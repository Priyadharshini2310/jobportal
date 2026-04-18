const odbc = require('odbc');
const connectionString = 'DSN=job_portal;UID=root;PWD=Dharshini@1323';

async function updateSchema() {
  let connection;
  try {
    connection = await odbc.connect(connectionString);
    console.log("Connected to MySQL via ODBC.");
    
    // Check if column exists, if not add it
    try {
        await connection.query("ALTER TABLE users ADD COLUMN is_admin BOOLEAN DEFAULT FALSE;");
        console.log("Successfully added is_admin column to users table.");
    } catch(err) {
        if (err.message.includes("Duplicate column name")) {
            console.log("Column is_admin already exists.");
        } else {
            console.error("Error adding is_admin column:", err.message);
        }
    }
    
    // Let's make one user an admin for testing (e.g. user_id 1)
    await connection.query("UPDATE users SET is_admin = TRUE WHERE user_id = 1;");
    console.log("Set user_id 1 as admin.");
    
    await connection.close();
  } catch (error) {
    console.error("ODBC Error:", error);
  }
}

updateSchema();
