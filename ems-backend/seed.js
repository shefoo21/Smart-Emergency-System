/**
 * seed.js — Populate ems_db tables with initial data matching the frontend's mockData.ts
 * Run: node seed.js
 */
const pool = require('./db');

async function seed() {
  console.log('🌱 Seeding database...\n');

  // ── Teams ────────────────────────────────────────────────
  const teams = [
    ['FIRE-01', 'Fire Unit', 'Madinat Nasr', 'Assigned', 85, 'Operational', 340, 280, 'RPT-001'],
    ['FIRE-02', 'Fire Unit', 'El Tagammu', 'On Route', 72, 'Operational', 180, 160, 'RPT-007'],
    ['AMB-01', 'Ambulance', 'El Zamalek', 'Available', 95, 'Operational', 310, 310, null],
    ['AMB-02', 'Ambulance', 'Downtown Cairo', 'Completed', 60, 'Operational', 480, 420, null],
    ['AMB-03', 'Ambulance', 'El Maadi', 'Assigned', 88, 'Operational', 200, 190, 'RPT-002'],
    ['RESCUE-01', 'Rescue', 'El Mohandessin', 'On Route', 78, 'Operational', 120, 310, 'RPT-005'],
    ['RESCUE-02', 'Rescue', 'Shubra', 'Arrived', 65, 'Operational', 290, 430, 'RPT-003'],
    ['POLICE-01', 'Police', 'El Dokki', 'Available', 90, 'Operational', 450, 290, null],
  ];

  // Clear existing data (order matters — FK constraints)
  await pool.query('DELETE FROM dispatch_messages');
  await pool.query('DELETE FROM reports');
  await pool.query('DELETE FROM hospitals');
  await pool.query('DELETE FROM teams');

  for (const t of teams) {
    await pool.query(
      `INSERT INTO teams (id, type, zone, status, fuel, equipment, lat, lng, active_mission_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      t
    );
  }
  console.log(`✅ Inserted ${teams.length} teams`);

  // ── Hospitals ────────────────────────────────────────────
  const hospitals = [
    ['H1', 'Kasr Al-Ainy Hospital', '2.4 km', '8 min', 78, 14, true, true, 5, 'Clear', 'Available', 62],
    ['H2', 'Dar Al-Fouad Hospital', '5.1 km', '15 min', 91, 4, true, false, 3, 'Moderate', 'Busy', 88],
    ['H3', 'Ain Shams Specialized Hospital', '6.2 km', '19 min', 48, 20, true, true, 6, 'Clear', 'Available', 42],
    ['H4', 'El Salam International Hospital', '3.6 km', '11 min', 72, 9, true, false, 4, 'Clear', 'Available', 65],
    ['H5', 'Saudi German Hospital', '7.8 km', '24 min', 99, 0, false, false, 0, 'Heavy', 'Full', 99],
    ['H6', 'Demerdash Hospital', '4.3 km', '13 min', 65, 11, true, true, 4, 'Clear', 'Available', 58],
    ['H7', "Children's Cancer Hospital 57357", '5.9 km', '17 min', 55, 18, true, false, 3, 'Moderate', 'Available', 50],
    ['H8', 'Armed Forces Medical Complex', '8.5 km', '26 min', 60, 22, true, true, 7, 'Clear', 'Available', 45],
    ['H9', 'Police Hospital Cairo', '3.1 km', '9 min', 83, 7, true, false, 3, 'Moderate', 'Busy', 80],
    ['H10', 'Al-Hilal Hospital', '2.0 km', '6 min', 70, 12, true, true, 5, 'Clear', 'Available', 68],
    ['H11', 'Baheya Foundation Hospital', '9.2 km', '28 min', 44, 8, false, false, 2, 'Clear', 'Available', 38],
  ];

  for (const h of hospitals) {
    await pool.query(
      `INSERT INTO hospitals (id, name, distance, eta, capacity, icu_beds, trauma_center, burn_unit, available_ambulances, traffic_status, status, er_load)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      h
    );
  }
  console.log(`✅ Inserted ${hospitals.length} hospitals`);

  // ── Reports ──────────────────────────────────────────────
  // NOTE: team_id must reference existing teams. Insert reports AFTER teams.
  const reports = [
    ['RPT-001', 'محمد عبد الله', '+20 10 123 4567', 'Fire', 'Madinat Nasr', '30.0561°N, 31.3397°E', 'Critical', 95, 'FIRE-01', 'On Route', 'حريق في مبنى تجاري، الألسنة وصلت للطوابق العليا.', '2026-05-08 08:12:00', '2026-05-08 08:22:00', null],
    ['RPT-002', 'فاطمة الزهراء', '+20 11 234 5678', 'Accident', 'El Maadi', '29.9602°N, 31.2569°E', 'High', 82, 'AMB-03', 'Assigned', 'تصادم بين 3 سيارات في شارع كورنيش المعادي.', '2026-05-08 08:18:00', null, null],
    ['RPT-003', 'عمر خالد', '+20 12 345 6789', 'Flood', 'Shubra', '30.1098°N, 31.2449°E', 'High', 78, 'RESCUE-02', 'Arrived', 'غرق في منطقة سكنية بسبب انفجار ماسورة مياه.', '2026-05-08 07:55:00', '2026-05-08 08:10:00', null],
    ['RPT-004', 'سارة محمد', '+20 10 456 7890', 'Electrical', 'El Dokki', '30.0626°N, 31.2089°E', 'Medium', 60, null, 'Pending', 'عطل كهربائي في برج سكني، انقطاع تام للكهرباء.', '2026-05-08 08:25:00', null, null],
    ['RPT-005', 'خالد إبراهيم', '+20 11 567 8901', 'Building Collapse', 'El Mohandessin', '30.0585°N, 31.2001°E', 'Critical', 98, 'RESCUE-01', 'On Route', 'انهيار جزئي في مبنى 5 طوابق، محاصرون تحت الأنقاض.', '2026-05-08 08:30:00', null, null],
    ['RPT-006', 'نور الأحمد', '+20 12 678 9012', 'Accident', 'Downtown Cairo', '30.0444°N, 31.2357°E', 'Low', 45, 'AMB-02', 'Completed', 'حادث بسيط في وسط البلد، إصابات طفيفة.', '2026-05-08 07:30:00', '2026-05-08 07:45:00', '2026-05-08 08:00:00'],
    ['RPT-007', 'يوسف الحسن', '+20 10 789 0123', 'Fire', 'El Tagammu', '30.0225°N, 31.4815°E', 'High', 85, 'FIRE-02', 'On Route', 'حريق في مستودع ينتشر إلى المباني المجاورة.', '2026-05-08 08:35:00', null, null],
  ];

  for (const r of reports) {
    await pool.query(
      `INSERT INTO reports (id, citizen_name, phone, emergency_type, zone, gps_location, severity, priority_score, team_id, status, description, created_at, arrival_time, completion_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      r
    );
  }
  console.log(`✅ Inserted ${reports.length} reports`);

  // ── Dispatch Messages ────────────────────────────────────
  const messages = [
    ['System', 'Dispatch channel active. All teams online.'],
    ['FIRE-01', 'En route to RPT-001. ETA 8 minutes.'],
    ['AMB-03', 'Requesting route update — heavy traffic on Exit 12.'],
  ];

  for (const m of messages) {
    await pool.query(
      `INSERT INTO dispatch_messages (sender, message_text) VALUES (?, ?)`,
      m
    );
  }
  console.log(`✅ Inserted ${messages.length} dispatch messages`);

  console.log('\n🎉 Database seeded successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
