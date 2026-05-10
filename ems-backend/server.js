const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`);
  }
});
const upload = multer({ storage });

// ─── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Initialize notifications table
pool.query(`
  CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`).then(() => console.log('Notifications table ready')).catch(console.error);

// ─── REST API: Notifications ────────────────────────────────

app.get('/api/notifications', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, message, type, is_read, DATE_FORMAT(created_at, '%H:%i') AS time
       FROM notifications ORDER BY created_at DESC LIMIT 50`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/notifications error:', err);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

app.put('/api/notifications/read-all', async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE');
    io.emit('notifications_read_all');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

// Helper to create notification
async function createNotification(title, message, type = 'info') {
  try {
    const [result] = await pool.query(
      'INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)',
      [title, message, type]
    );
    const [rows] = await pool.query(
      `SELECT id, title, message, type, is_read, DATE_FORMAT(created_at, '%H:%i') AS time
       FROM notifications WHERE id = ?`,
      [result.insertId]
    );
    io.emit('new_notification', rows[0]);
  } catch (err) {
    console.error('Error creating notification:', err);
  }
}

// ─── REST API: Auth ─────────────────────────────────────────

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }
    const [rows] = await pool.query(
      'SELECT id, username, password, role, display_name, team_id FROM users WHERE username = ?',
      [username]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Don't send password hash back to client
    delete user.password;
    res.json(user);
  } catch (err) {
    console.error('POST /api/login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ─── REST API: Reports ──────────────────────────────────────

// GET all reports
app.get('/api/reports', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, citizen_name AS citizen, phone, emergency_type AS type, zone,
              gps_location AS gps, severity, priority_score AS priority,
              team_id AS team, status, description, image_url,
              DATE_FORMAT(created_at, '%H:%i') AS created,
              IFNULL(DATE_FORMAT(arrival_time, '%H:%i'), '') AS arrival,
              IFNULL(DATE_FORMAT(completion_time, '%H:%i'), '') AS completion,
              lat, lng
       FROM reports ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/reports error:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// POST new report (Citizen SOS / Manual / Simulation)
app.post('/api/reports', upload.single('image'), async (req, res) => {
  try {
    const {
      id, citizen_name, phone, emergency_type, zone,
      gps_location, severity, priority_score, description, lat, lng
    } = req.body;
    
    // Check if file is uploaded and handle image URL
    let image_url = req.body.image_url || null;
    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
    }

    const reportId = id || `RPT-${String(Date.now()).slice(-6)}`;

    await pool.query(
      `INSERT INTO reports
         (id, citizen_name, phone, emergency_type, zone, gps_location,
          severity, priority_score, status, description, image_url, lat, lng)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?)`,
      [reportId, citizen_name || 'Anonymous', phone || '', emergency_type, zone || '',
       gps_location || '', severity || 'Medium', priority_score || 50, description || '',
       image_url, lat || null, lng || null]
    );

    const [rows] = await pool.query(
      `SELECT id, citizen_name AS citizen, phone, emergency_type AS type, zone,
              gps_location AS gps, severity, priority_score AS priority,
              team_id AS team, status, description, image_url,
              DATE_FORMAT(created_at, '%H:%i') AS created,
              '' AS arrival, '' AS completion, lat, lng
       FROM reports WHERE id = ?`,
      [reportId]
    );

    const newReport = rows[0];
    
    // Create notification
    await createNotification(
      'New Emergency Report',
      `A new ${severity || 'Medium'} priority ${emergency_type} emergency was reported in ${zone || 'Unknown Zone'}.`,
      severity === 'Critical' ? 'error' : severity === 'High' ? 'warning' : 'info'
    );

    io.emit('new_report', newReport);
    res.status(201).json(newReport);
  } catch (err) {
    console.error('POST /api/reports error:', err);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

// PUT update report status + assigned team
app.put('/api/reports/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, team_id } = req.body;

    const fields = [];
    const values = [];
    if (status) {
      fields.push('status = ?');
      values.push(status);
      if (status === 'Arrived') fields.push('arrival_time = NOW()');
      if (status === 'Completed') fields.push('completion_time = NOW()');
    }
    if (team_id !== undefined) {
      fields.push('team_id = ?');
      values.push(team_id || null);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);
    await pool.query(`UPDATE reports SET ${fields.join(', ')} WHERE id = ?`, values);

    const [rows] = await pool.query(
      `SELECT id, citizen_name AS citizen, phone, emergency_type AS type, zone,
              gps_location AS gps, severity, priority_score AS priority,
              team_id AS team, status, description, image_url,
              DATE_FORMAT(created_at, '%H:%i') AS created,
              IFNULL(DATE_FORMAT(arrival_time, '%H:%i'), '') AS arrival,
              IFNULL(DATE_FORMAT(completion_time, '%H:%i'), '') AS completion,
              lat, lng
       FROM reports WHERE id = ?`,
      [id]
    );

    const updated = rows[0];
    io.emit('report_updated', updated);
    res.json(updated);
  } catch (err) {
    console.error('PUT /api/reports/:id/status error:', err);
    res.status(500).json({ error: 'Failed to update report' });
  }
});

// DELETE report
app.delete('/api/reports/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM reports WHERE id = ?', [id]);
    io.emit('report_deleted', { id });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/reports/:id error:', err);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// ─── REST API: Teams ────────────────────────────────────────

app.get('/api/teams', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, type, zone, status, fuel, equipment, lat, lng,
              active_mission_id AS mission
       FROM teams`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/teams error:', err);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

app.put('/api/teams/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, active_mission_id } = req.body;

    const fields = [];
    const values = [];
    if (status) { fields.push('status = ?'); values.push(status); }
    if (active_mission_id !== undefined) {
      fields.push('active_mission_id = ?');
      values.push(active_mission_id || null);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(id);
    await pool.query(`UPDATE teams SET ${fields.join(', ')} WHERE id = ?`, values);

    const [rows] = await pool.query(
      `SELECT id, type, zone, status, fuel, equipment, lat, lng,
              active_mission_id AS mission
       FROM teams WHERE id = ?`,
      [id]
    );

    const updated = rows[0];
    io.emit('team_updated', updated);
    res.json(updated);
  } catch (err) {
    console.error('PUT /api/teams/:id/status error:', err);
    res.status(500).json({ error: 'Failed to update team' });
  }
});

// ─── REST API: Hospitals ────────────────────────────────────

app.get('/api/hospitals', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, name_ar AS nameAr, distance, eta, capacity, icu_beds AS icu,
              trauma_center AS trauma, burn_unit AS burn,
              available_ambulances AS ambulance,
              traffic_status AS traffic, status, er_load AS er, lat, lng
       FROM hospitals`
    );
    const mapped = rows.map(h => ({
      ...h,
      trauma: !!h.trauma,
      burn: !!h.burn,
    }));
    res.json(mapped);
  } catch (err) {
    console.error('GET /api/hospitals error:', err);
    res.status(500).json({ error: 'Failed to fetch hospitals' });
  }
});

// ─── REST API: Dispatch Messages ────────────────────────────

app.get('/api/dispatch-messages', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, sender, message_text AS text,
              DATE_FORMAT(created_at, '%H:%i') AS time
       FROM dispatch_messages ORDER BY created_at ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /api/dispatch-messages error:', err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.post('/api/dispatch-messages', async (req, res) => {
  try {
    const { sender, message_text } = req.body;
    const [result] = await pool.query(
      `INSERT INTO dispatch_messages (sender, message_text) VALUES (?, ?)`,
      [sender || 'Admin', message_text]
    );
    const [rows] = await pool.query(
      `SELECT id, sender, message_text AS text,
              DATE_FORMAT(created_at, '%H:%i') AS time
       FROM dispatch_messages WHERE id = ?`,
      [result.insertId]
    );
    const newMsg = rows[0];
    io.emit('new_dispatch_message', newMsg);
    res.status(201).json(newMsg);
  } catch (err) {
    console.error('POST /api/dispatch-messages error:', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// ─── REST API: Analytics ────────────────────────────────────

app.get('/api/analytics', async (req, res) => {
  try {
    // By type
    const [byType] = await pool.query(
      `SELECT emergency_type AS name, COUNT(*) AS value FROM reports GROUP BY emergency_type`
    );
    const typeColors = { Fire: '#EF4444', Accident: '#F97316', Flood: '#3B82F6', Electrical: '#FACC15', 'Building Collapse': '#8B5CF6' };
    const byTypeData = byType.map(r => ({ name: r.name, value: r.value, color: typeColors[r.name] || '#6B7280' }));

    // By zone
    const [byZone] = await pool.query(
      `SELECT zone, COUNT(*) AS incidents FROM reports GROUP BY zone ORDER BY incidents DESC LIMIT 10`
    );
    const zoneColors = ['#EF4444', '#F97316', '#3B82F6', '#FACC15', '#8B5CF6', '#22C55E', '#EC4899', '#14B8A6', '#F59E0B', '#6366F1'];
    const byZoneData = byZone.map((r, i) => ({ zone: r.zone, incidents: r.incidents, color: zoneColors[i % zoneColors.length] }));

    // Hospital load
    const [hospitals] = await pool.query('SELECT name, er_load AS `load` FROM hospitals');

    // Team efficiency (static for now — in production this would be calculated)
    const [teams] = await pool.query('SELECT id AS team FROM teams');
    const teamEfficiency = teams.map(t => ({
      team: t.team,
      missions: Math.floor(Math.random() * 15 + 3),
      avgTime: Math.floor(Math.random() * 20 + 10),
      rating: Math.floor(Math.random() * 15 + 82),
    }));

    res.json({
      byType: byTypeData,
      byZone: byZoneData,
      hospitalLoad: hospitals,
      teamEfficiency,
      responseTime: [
        { hour: '00:00', time: 8.2 }, { hour: '02:00', time: 6.5 }, { hour: '04:00', time: 5.8 },
        { hour: '06:00', time: 7.1 }, { hour: '08:00', time: 9.4 }, { hour: '10:00', time: 11.2 },
        { hour: '12:00', time: 12.8 }, { hour: '14:00', time: 10.5 }, { hour: '16:00', time: 13.1 },
        { hour: '18:00', time: 14.5 }, { hour: '20:00', time: 11.8 }, { hour: '22:00', time: 9.2 },
      ],
    });
  } catch (err) {
    console.error('GET /api/analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// ─── Socket.io ──────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
  });
});

// ─── Start Server ───────────────────────────────────────────

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 EMS Backend running on http://localhost:${PORT}`);
  console.log(`📡 Socket.io ready for real-time connections\n`);
});
