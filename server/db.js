// db.js
const odbc = require('odbc');

// WE USE THE "DSN" YOU JUST CREATED IN WINDOWS
// Make sure to replace 'your_password' with your real MySQL password!
const connectionString = 'DSN=job_portal;UID=root;PWD=Dharshini@1323';

async function query(sql, params = []) {
  let connection;
  try {
    connection = await odbc.connect(connectionString);
    const result = await connection.query(sql, params);
    await connection.close();
    return result;
  } catch (error) {
    if (connection) await connection.close();
    console.error("ODBC Error:", error);
    throw error;
  }
}

module.exports = { query };