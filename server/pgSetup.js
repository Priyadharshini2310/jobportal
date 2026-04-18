const { Pool } = require('pg');

const pgPool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: '12345678', 
  port: 5433, 
});

async function runPgSetup() {
  const client = await pgPool.connect();
  try {
    console.log(" Connected to PostgreSQL Data Warehouse...");

    // 1. Create a native Activity Logs table for the Admin Dashboard
    await client.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        log_id SERIAL PRIMARY KEY,
        action_type VARCHAR(255) NOT NULL,
        user_id VARCHAR(255),
        details JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log(" Created activity_logs table.");

    // 2. Create a system_events table to capture all system-level events (e.g., user logins, errors, etc.)
    await client.query(`
      CREATE TABLE IF NOT EXISTS system_events (
        event_id SERIAL PRIMARY KEY,
        event_name VARCHAR(255) NOT NULL,
        event_data JSONB,
        occurred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log(" Created system_events table.");

    // 3. Create PL/pgSQL Function AND Trigger
    await client.query(`
      CREATE OR REPLACE FUNCTION audit_system_event()
      RETURNS TRIGGER AS $$
      BEGIN
        INSERT INTO activity_logs (action_type, user_id, details, created_at)
        VALUES (
          'SYSTEM_EVENT', 
          NEW.event_data->>'user_id', 
          NEW.event_data, 
          NEW.occurred_at
        );
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log("Created audit_system_event() function.");

    // Drop first so we can re-create safely
    await client.query(`DROP TRIGGER IF EXISTS trigger_audit_system_event ON system_events;`);

    await client.query(`
      CREATE TRIGGER trigger_audit_system_event
      AFTER INSERT ON system_events
      FOR EACH ROW
      EXECUTE FUNCTION audit_system_event();
    `);
    console.log("Attached PostgreSQL trigger to system_events.");

    console.log("PostgreSQL Setup Complete!");
  } catch (err) {
    console.error("PostgreSQL Setup Error:", err.message);
  } finally {
    client.release();
    pgPool.end();
  }
}

runPgSetup();
