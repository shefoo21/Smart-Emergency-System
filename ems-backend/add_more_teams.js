const pool = require('./db');
const bcrypt = require('bcrypt');

async function addMoreTeams() {
  const hash = async (pwd) => await bcrypt.hash(pwd, 10);
  const password = await hash('rescue123');

  const newTeams = [];
  const newUsers = [];
  
  for (let i = 4; i <= 24; i++) {
    const id = `AMB-${i.toString().padStart(2, '0')}`;
    newTeams.push([id, 'Ambulance', 'Cairo Center', 'Available', 100, 'Operational', 30.0444 + (Math.random()*0.1 - 0.05), 31.2357 + (Math.random()*0.1 - 0.05), null]);
    newUsers.push([`amb_unit_${i.toString().padStart(2, '0')}`, password, 'team', `Ambulance ${i}`, id]);
  }
  
  for (let i = 3; i <= 23; i++) {
    const id = `FIRE-${i.toString().padStart(2, '0')}`;
    newTeams.push([id, 'Fire Unit', 'Giza', 'Available', 100, 'Operational', 30.0131 + (Math.random()*0.1 - 0.05), 31.2089 + (Math.random()*0.1 - 0.05), null]);
    newUsers.push([`fire_unit_${i.toString().padStart(2, '0')}`, password, 'team', `Fire Unit ${i}`, id]);
  }
  
  for (let i = 3; i <= 23; i++) {
    const id = `RESCUE-${i.toString().padStart(2, '0')}`;
    newTeams.push([id, 'Rescue', 'Heliopolis', 'Available', 100, 'Operational', 30.0880 + (Math.random()*0.1 - 0.05), 31.3218 + (Math.random()*0.1 - 0.05), null]);
    newUsers.push([`rescue_team_${i.toString().padStart(2, '0')}`, password, 'team', `Rescue Team ${i}`, id]);
  }

  for (const t of newTeams) {
    await pool.query(`INSERT IGNORE INTO teams (id, type, zone, status, fuel, equipment, lat, lng, active_mission_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, t);
  }
  
  for (const u of newUsers) {
    await pool.query(`INSERT IGNORE INTO users (username, password, role, display_name, team_id) VALUES (?, ?, ?, ?, ?)`, u);
  }

  console.log('Added 60+ new teams!');
  process.exit(0);
}

addMoreTeams().catch(console.error);
