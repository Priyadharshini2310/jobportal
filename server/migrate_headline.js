// migrate_headline.js — Run from /server directory
// Uses the same ODBC connection as the main server
const { query } = require('./db');

(async () => {
  try {
    await query('ALTER TABLE job_seekers ADD COLUMN headline VARCHAR(300) DEFAULT NULL');
    console.log('SUCCESS: headline column added to job_seekers table');
  } catch(e) {
    if (e.message && e.message.includes('Duplicate column name')) {
      console.log('OK: headline column already exists');
    } else {
      console.log('Could not ALTER TABLE automatically. Please run this SQL in MySQL Workbench:');
      console.log('  ALTER TABLE job_seekers ADD COLUMN headline VARCHAR(300) DEFAULT NULL;');
      console.log('  Error was:', e.message || e);
    }
  }
})();
