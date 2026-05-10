/**
 * setup-db.js — Creates the ems_db database and all tables if they don't exist.
 * Run BEFORE seed.js: node setup-db.js
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

async function setup() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
  });

  console.log('🔧 Creating database ems_db if not exists...');
  await conn.query('CREATE DATABASE IF NOT EXISTS ems_db');
  await conn.query('USE ems_db');

  console.log('📋 Creating tables...');

  // ── Users ──────────────────────────────────────────────────
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT           NOT NULL AUTO_INCREMENT,
      username      VARCHAR(100)  NOT NULL UNIQUE,
      password      VARCHAR(255)  NOT NULL,
      role          VARCHAR(20)   NOT NULL DEFAULT 'admin',
      display_name  VARCHAR(100)  DEFAULT NULL,
      team_id       VARCHAR(20)   DEFAULT NULL,
      created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    )
  `);

  // ── Teams ──────────────────────────────────────────────────
  await conn.query(`
    CREATE TABLE IF NOT EXISTS teams (
      id                VARCHAR(20)   NOT NULL,
      type              VARCHAR(50)   NOT NULL,
      zone              VARCHAR(100)  NOT NULL,
      status            VARCHAR(50)   NOT NULL DEFAULT 'Available',
      fuel              INT           NOT NULL DEFAULT 100,
      equipment         VARCHAR(255)  DEFAULT NULL,
      lat               FLOAT         DEFAULT NULL,
      lng               FLOAT         DEFAULT NULL,
      active_mission_id VARCHAR(20)   DEFAULT NULL,
      PRIMARY KEY (id)
    )
  `);

  // ── Hospitals ──────────────────────────────────────────────
  await conn.query(`
    CREATE TABLE IF NOT EXISTS hospitals (
      id                    VARCHAR(20)   NOT NULL,
      name                  VARCHAR(150)  NOT NULL,
      name_ar               VARCHAR(150)  DEFAULT NULL,
      distance              VARCHAR(50)   DEFAULT NULL,
      eta                   VARCHAR(50)   DEFAULT NULL,
      capacity              INT           NOT NULL DEFAULT 0,
      icu_beds              INT           NOT NULL DEFAULT 0,
      trauma_center         BOOLEAN       NOT NULL DEFAULT FALSE,
      burn_unit             BOOLEAN       NOT NULL DEFAULT FALSE,
      available_ambulances  INT           NOT NULL DEFAULT 0,
      traffic_status        VARCHAR(50)   DEFAULT NULL,
      status                VARCHAR(50)   NOT NULL DEFAULT 'Available',
      er_load               INT           NOT NULL DEFAULT 0,
      lat                   FLOAT         DEFAULT NULL,
      lng                   FLOAT         DEFAULT NULL,
      PRIMARY KEY (id)
    )
  `);

  // ── Reports ────────────────────────────────────────────────
  await conn.query(`
    CREATE TABLE IF NOT EXISTS reports (
      id              VARCHAR(20)   NOT NULL,
      citizen_name    VARCHAR(100)  NOT NULL,
      phone           VARCHAR(30)   DEFAULT NULL,
      emergency_type  VARCHAR(100)  NOT NULL,
      zone            VARCHAR(100)  NOT NULL,
      gps_location    VARCHAR(100)  DEFAULT NULL,
      severity        VARCHAR(20)   NOT NULL DEFAULT 'Medium',
      priority_score  INT           NOT NULL DEFAULT 0,
      team_id         VARCHAR(20)   DEFAULT NULL,
      status          VARCHAR(20)   NOT NULL DEFAULT 'Pending',
      description     TEXT          DEFAULT NULL,
      image_url       VARCHAR(500)  DEFAULT NULL,
      created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
      arrival_time    DATETIME      DEFAULT NULL,
      completion_time DATETIME      DEFAULT NULL,
      lat             FLOAT         DEFAULT NULL,
      lng             FLOAT         DEFAULT NULL,
      PRIMARY KEY (id)
    )
  `);

  // ── Dispatch Messages ──────────────────────────────────────
  await conn.query(`
    CREATE TABLE IF NOT EXISTS dispatch_messages (
      id           INT           NOT NULL AUTO_INCREMENT,
      sender       VARCHAR(50)   NOT NULL,
      message_text TEXT          NOT NULL,
      created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    )
  `);

  // ── Insert default users ───────────────────────────────────
  const [existingUsers] = await conn.query('SELECT COUNT(*) AS cnt FROM users');
  if (existingUsers[0].cnt === 0) {
    console.log('👤 Inserting default users...');
    await conn.query(`
      INSERT INTO users (username, password, role, display_name, team_id) VALUES
      ('admin', 'admin123', 'admin', 'Admin Commander', NULL),
      ('FIRE-01', 'fire123', 'team', 'Fire Unit 01', 'FIRE-01'),
      ('FIRE-02', 'fire123', 'team', 'Fire Unit 02', 'FIRE-02'),
      ('AMB-01', 'amb123', 'team', 'Ambulance 01', 'AMB-01'),
      ('AMB-02', 'amb123', 'team', 'Ambulance 02', 'AMB-02'),
      ('AMB-03', 'amb123', 'team', 'Ambulance 03', 'AMB-03'),
      ('RESCUE-01', 'rescue123', 'team', 'Rescue Team 01', 'RESCUE-01'),
      ('RESCUE-02', 'rescue123', 'team', 'Rescue Team 02', 'RESCUE-02'),
      ('POLICE-01', 'police123', 'team', 'Police Unit 01', 'POLICE-01')
    `);
  }

  // ── Insert default teams if empty ──────────────────────────
  const [existingTeams] = await conn.query('SELECT COUNT(*) AS cnt FROM teams');
  if (existingTeams[0].cnt === 0) {
    console.log('🚑 Inserting default teams...');
    await conn.query(`
      INSERT INTO teams (id, type, zone, status, fuel, equipment, lat, lng) VALUES
      ('FIRE-01', 'Fire Unit', 'Madinat Nasr', 'Available', 85, 'Operational', 30.0561, 31.3397),
      ('FIRE-02', 'Fire Unit', 'El Tagammu', 'Available', 72, 'Operational', 30.0225, 31.4815),
      ('AMB-01', 'Ambulance', 'El Zamalek', 'Available', 95, 'Operational', 30.0655, 31.2243),
      ('AMB-02', 'Ambulance', 'Downtown Cairo', 'Available', 60, 'Operational', 30.0444, 31.2357),
      ('AMB-03', 'Ambulance', 'El Maadi', 'Available', 88, 'Operational', 29.9602, 31.2569),
      ('RESCUE-01', 'Rescue', 'El Mohandessin', 'Available', 78, 'Operational', 30.0585, 31.2001),
      ('RESCUE-02', 'Rescue', 'Shubra', 'Available', 65, 'Operational', 30.1098, 31.2449),
      ('POLICE-01', 'Police', 'El Dokki', 'Available', 90, 'Operational', 30.0626, 31.2089)
    `);
  }

  // ── Insert default hospitals if empty ──────────────────────
  const [existingHospitals] = await conn.query('SELECT COUNT(*) AS cnt FROM hospitals');
  if (existingHospitals[0].cnt === 0) {
    console.log('🏥 Inserting default hospitals...');
    await conn.query(`
      INSERT INTO hospitals (id, name, name_ar, distance, eta, capacity, icu_beds, trauma_center, burn_unit, available_ambulances, traffic_status, status, er_load, lat, lng) VALUES
      ('H1', 'Kasr Al-Ainy Hospital', 'مستشفى قصر العيني', '2.4 km', '8 min', 78, 14, true, true, 5, 'Clear', 'Available', 62, 30.0300, 31.2271),
      ('H2', 'Dar Al-Fouad Hospital', 'مستشفى دار الفؤاد', '5.1 km', '15 min', 91, 4, true, false, 3, 'Moderate', 'Busy', 88, 30.0740, 31.0190),
      ('H3', 'Ain Shams Specialized Hospital', 'عين شمس التخصصي', '6.2 km', '19 min', 48, 20, true, true, 6, 'Clear', 'Available', 42, 30.0780, 31.2810),
      ('H4', 'El Salam International Hospital', 'مستشفى السلام الدولي', '3.6 km', '11 min', 72, 9, true, false, 4, 'Clear', 'Available', 65, 30.0690, 31.3450),
      ('H5', 'Saudi German Hospital', 'المستشفى السعودي الألماني', '7.8 km', '24 min', 99, 0, false, false, 0, 'Heavy', 'Full', 99, 30.0200, 31.4400),
      ('H6', 'Demerdash Hospital', 'مستشفى الدمرداش', '4.3 km', '13 min', 65, 11, true, true, 4, 'Clear', 'Available', 58, 30.0780, 31.2810),
      ('H7', 'Children''s Cancer Hospital 57357', 'مستشفى 57357', '5.9 km', '17 min', 55, 18, true, false, 3, 'Moderate', 'Available', 50, 30.0130, 31.2080),
      ('H8', 'Armed Forces Medical Complex', 'مجمع القوات المسلحة الطبي', '8.5 km', '26 min', 60, 22, true, true, 7, 'Clear', 'Available', 45, 30.0830, 31.3350),
      ('H9', 'Police Hospital Cairo', 'مستشفى الشرطة', '3.1 km', '9 min', 83, 7, true, false, 3, 'Moderate', 'Busy', 80, 30.0590, 31.2450),
      ('H10', 'Al-Hilal Hospital', 'مستشفى الهلال', '2.0 km', '6 min', 70, 12, true, true, 5, 'Clear', 'Available', 68, 30.0500, 31.2500),
      ('H11', 'Baheya Foundation Hospital', 'مستشفى بهية', '9.2 km', '28 min', 44, 8, false, false, 2, 'Clear', 'Available', 38, 29.9870, 31.3100)
    `);
  }

  console.log('✅ All tables and default data created successfully!');
  await conn.end();
  process.exit(0);
}

setup().catch(err => {
  console.error('❌ Setup failed:', err.message);
  process.exit(1);
});
