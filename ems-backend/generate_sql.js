const bcrypt = require('bcrypt');
const fs = require('fs');

async function generateSQL() {
  const saltRounds = 10;
  const hash = async (pwd) => await bcrypt.hash(pwd, saltRounds);

  const adminPwd = await hash('Admin@2026');
  const fire1Pwd = await hash('Fire@111');
  const fire2Pwd = await hash('Fire@222');
  const amb1Pwd = await hash('Amb@111');
  const amb2Pwd = await hash('Amb@222');
  const amb3Pwd = await hash('Amb@333');
  const rescue1Pwd = await hash('Rescue@111');
  const rescue2Pwd = await hash('Rescue@222');
  const police1Pwd = await hash('Police@111');

  const sql = `-- --------------------------------------------------------
-- Database setup for Smart Emergency Management System (ems_db)
-- --------------------------------------------------------
CREATE DATABASE IF NOT EXISTS ems_db;
USE ems_db;

-- --------------------------------------------------------
-- Table Structure for table \`users\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin',
  display_name VARCHAR(100) DEFAULT NULL,
  team_id VARCHAR(20) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

INSERT INTO users (username, password, role, display_name, team_id) VALUES
('commander', '${adminPwd}', 'admin', 'Admin Commander', NULL),
('fire_unit_01', '${fire1Pwd}', 'team', 'Fire Unit 01', 'FIRE-01'),
('fire_unit_02', '${fire2Pwd}', 'team', 'Fire Unit 02', 'FIRE-02'),
('amb_unit_01', '${amb1Pwd}', 'team', 'Ambulance 01', 'AMB-01'),
('amb_unit_02', '${amb2Pwd}', 'team', 'Ambulance 02', 'AMB-02'),
('amb_unit_03', '${amb3Pwd}', 'team', 'Ambulance 03', 'AMB-03'),
('rescue_team_01', '${rescue1Pwd}', 'team', 'Rescue Team 01', 'RESCUE-01'),
('rescue_team_02', '${rescue2Pwd}', 'team', 'Rescue Team 02', 'RESCUE-02'),
('police_unit_01', '${police1Pwd}', 'team', 'Police Unit 01', 'POLICE-01');

-- --------------------------------------------------------
-- Table Structure for table \`teams\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS teams;
CREATE TABLE teams (
  id VARCHAR(20) NOT NULL,
  type VARCHAR(50) NOT NULL,
  zone VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'Available',
  fuel INT NOT NULL DEFAULT 100,
  equipment VARCHAR(255) DEFAULT NULL,
  lat FLOAT DEFAULT NULL,
  lng FLOAT DEFAULT NULL,
  active_mission_id VARCHAR(20) DEFAULT NULL,
  PRIMARY KEY (id)
);

INSERT INTO teams (id, type, zone, status, fuel, equipment, lat, lng, active_mission_id) VALUES
('FIRE-01', 'Fire Unit', 'Madinat Nasr', 'Assigned', 85, 'Operational', 30.0561, 31.3397, 'RPT-001'),
('FIRE-02', 'Fire Unit', 'El Tagammu', 'On Route', 72, 'Operational', 30.0225, 31.4815, 'RPT-007'),
('AMB-01', 'Ambulance', 'El Zamalek', 'Available', 95, 'Operational', 30.0655, 31.2243, NULL),
('AMB-02', 'Ambulance', 'Downtown Cairo', 'Completed', 60, 'Operational', 30.0444, 31.2357, NULL),
('AMB-03', 'Ambulance', 'El Maadi', 'Assigned', 88, 'Operational', 29.9602, 31.2569, 'RPT-002'),
('RESCUE-01', 'Rescue', 'El Mohandessin', 'On Route', 78, 'Operational', 30.0585, 31.2001, 'RPT-005'),
('RESCUE-02', 'Rescue', 'Shubra', 'Arrived', 65, 'Operational', 30.1098, 31.2449, 'RPT-003'),
('POLICE-01', 'Police', 'El Dokki', 'Available', 90, 'Operational', 30.0626, 31.2089, NULL);

-- --------------------------------------------------------
-- Table Structure for table \`hospitals\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS hospitals;
CREATE TABLE hospitals (
  id VARCHAR(20) NOT NULL,
  name VARCHAR(150) NOT NULL,
  name_ar VARCHAR(150) DEFAULT NULL,
  distance VARCHAR(50) DEFAULT NULL,
  eta VARCHAR(50) DEFAULT NULL,
  capacity INT NOT NULL DEFAULT 0,
  icu_beds INT NOT NULL DEFAULT 0,
  trauma_center BOOLEAN NOT NULL DEFAULT FALSE,
  burn_unit BOOLEAN NOT NULL DEFAULT FALSE,
  available_ambulances INT NOT NULL DEFAULT 0,
  traffic_status VARCHAR(50) DEFAULT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'Available',
  er_load INT NOT NULL DEFAULT 0,
  lat FLOAT DEFAULT NULL,
  lng FLOAT DEFAULT NULL,
  PRIMARY KEY (id)
);

INSERT INTO hospitals (id, name, name_ar, distance, eta, capacity, icu_beds, trauma_center, burn_unit, available_ambulances, traffic_status, status, er_load, lat, lng) VALUES
('H1', 'Kasr Al-Ainy Hospital', 'مستشفى قصر العيني', '2.4 km', '8 min', 78, 14, TRUE, TRUE, 5, 'Clear', 'Available', 62, 30.0300, 31.2271),
('H2', 'Dar Al-Fouad Hospital', 'مستشفى دار الفؤاد', '5.1 km', '15 min', 91, 4, TRUE, FALSE, 3, 'Moderate', 'Busy', 88, 30.0740, 31.0190),
('H3', 'Ain Shams Specialized Hospital', 'عين شمس التخصصي', '6.2 km', '19 min', 48, 20, TRUE, TRUE, 6, 'Clear', 'Available', 42, 30.0780, 31.2810),
('H4', 'El Salam International Hospital', 'مستشفى السلام الدولي', '3.6 km', '11 min', 72, 9, TRUE, FALSE, 4, 'Clear', 'Available', 65, 30.0690, 31.3450),
('H5', 'Saudi German Hospital', 'المستشفى السعودي الألماني', '7.8 km', '24 min', 99, 0, FALSE, FALSE, 0, 'Heavy', 'Full', 99, 30.0200, 31.4400),
('H6', 'Demerdash Hospital', 'مستشفى الدمرداش', '4.3 km', '13 min', 65, 11, TRUE, TRUE, 4, 'Clear', 'Available', 58, 30.0780, 31.2810),
('H7', 'Children''s Cancer Hospital 57357', 'مستشفى 57357', '5.9 km', '17 min', 55, 18, TRUE, FALSE, 3, 'Moderate', 'Available', 50, 30.0130, 31.2080),
('H8', 'Armed Forces Medical Complex', 'مجمع القوات المسلحة الطبي', '8.5 km', '26 min', 60, 22, TRUE, TRUE, 7, 'Clear', 'Available', 45, 30.0830, 31.3350),
('H9', 'Police Hospital Cairo', 'مستشفى الشرطة', '3.1 km', '9 min', 83, 7, TRUE, FALSE, 3, 'Moderate', 'Busy', 80, 30.0590, 31.2450),
('H10', 'Al-Hilal Hospital', 'مستشفى الهلال', '2.0 km', '6 min', 70, 12, TRUE, TRUE, 5, 'Clear', 'Available', 68, 30.0500, 31.2500),
('H11', 'Baheya Foundation Hospital', 'مستشفى بهية', '9.2 km', '28 min', 44, 8, FALSE, FALSE, 2, 'Clear', 'Available', 38, 29.9870, 31.3100);

-- --------------------------------------------------------
-- Table Structure for table \`reports\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS reports;
CREATE TABLE reports (
  id VARCHAR(20) NOT NULL,
  citizen_name VARCHAR(100) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  emergency_type VARCHAR(100) NOT NULL,
  zone VARCHAR(100) NOT NULL,
  gps_location VARCHAR(100) DEFAULT NULL,
  severity VARCHAR(20) NOT NULL DEFAULT 'Medium',
  priority_score INT NOT NULL DEFAULT 0,
  team_id VARCHAR(20) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  description TEXT DEFAULT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  arrival_time DATETIME DEFAULT NULL,
  completion_time DATETIME DEFAULT NULL,
  lat FLOAT DEFAULT NULL,
  lng FLOAT DEFAULT NULL,
  PRIMARY KEY (id)
);

INSERT INTO reports (id, citizen_name, phone, emergency_type, zone, gps_location, severity, priority_score, team_id, status, description, created_at, arrival_time, completion_time, lat, lng) VALUES
('RPT-001', 'محمد عبد الله', '+20 10 123 4567', 'Fire', 'Madinat Nasr', '30.0561°N, 31.3397°E', 'Critical', 95, 'FIRE-01', 'On Route', 'حريق في مبنى تجاري، الألسنة وصلت للطوابق العليا.', '2026-05-08 08:12:00', '2026-05-08 08:22:00', NULL, 30.0561, 31.3397),
('RPT-002', 'فاطمة الزهراء', '+20 11 234 5678', 'Accident', 'El Maadi', '29.9602°N, 31.2569°E', 'High', 82, 'AMB-03', 'Assigned', 'تصادم بين 3 سيارات في شارع كورنيش المعادي.', '2026-05-08 08:18:00', NULL, NULL, 29.9602, 31.2569),
('RPT-003', 'عمر خالد', '+20 12 345 6789', 'Flood', 'Shubra', '30.1098°N, 31.2449°E', 'High', 78, 'RESCUE-02', 'Arrived', 'غرق في منطقة سكنية بسبب انفجار ماسورة مياه.', '2026-05-08 07:55:00', '2026-05-08 08:10:00', NULL, 30.1098, 31.2449),
('RPT-004', 'سارة محمد', '+20 10 456 7890', 'Electrical', 'El Dokki', '30.0626°N, 31.2089°E', 'Medium', 60, NULL, 'Pending', 'عطل كهربائي في برج سكني، انقطاع تام للكهرباء.', '2026-05-08 08:25:00', NULL, NULL, 30.0626, 31.2089),
('RPT-005', 'خالد إبراهيم', '+20 11 567 8901', 'Building Collapse', 'El Mohandessin', '30.0585°N, 31.2001°E', 'Critical', 98, 'RESCUE-01', 'On Route', 'انهيار جزئي في مبنى 5 طوابق، محاصرون تحت الأنقاض.', '2026-05-08 08:30:00', NULL, NULL, 30.0585, 31.2001),
('RPT-006', 'نور الأحمد', '+20 12 678 9012', 'Accident', 'Downtown Cairo', '30.0444°N, 31.2357°E', 'Low', 45, 'AMB-02', 'Completed', 'حادث بسيط في وسط البلد، إصابات طفيفة.', '2026-05-08 07:30:00', '2026-05-08 07:45:00', '2026-05-08 08:00:00', 30.0444, 31.2357),
('RPT-007', 'يوسف الحسن', '+20 10 789 0123', 'Fire', 'El Tagammu', '30.0225°N, 31.4815°E', 'High', 85, 'FIRE-02', 'On Route', 'حريق في مستودع ينتشر إلى المباني المجاورة.', '2026-05-08 08:35:00', NULL, NULL, 30.0225, 31.4815);

-- --------------------------------------------------------
-- Table Structure for table \`dispatch_messages\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS dispatch_messages;
CREATE TABLE dispatch_messages (
  id INT NOT NULL AUTO_INCREMENT,
  sender VARCHAR(50) NOT NULL,
  message_text TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

INSERT INTO dispatch_messages (sender, message_text) VALUES
('System', 'Dispatch channel active. All teams online.'),
('FIRE-01', 'En route to RPT-001. ETA 8 minutes.'),
('AMB-03', 'Requesting route update — heavy traffic on Exit 12.');

-- --------------------------------------------------------
-- Table Structure for table \`notifications\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
  id INT NOT NULL AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);
`;

  fs.writeFileSync('database.sql', sql);
  console.log('database.sql generated successfully.');
}

generateSQL().catch(console.error);
