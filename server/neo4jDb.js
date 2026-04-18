// server/neo4jDb.js
const neo4j = require('neo4j-driver');

// Default Neo4j local port is 7687 (bolt protocol)
const uri = 'bolt://localhost:7687';
const user = 'neo4j';
const password = 'Dharshini@1323'; // Your Neo4j Desktop password

// Create the driver instance
const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

// Test the connection immediately when the server starts
const testConnection = async () => {
    try {
        const serverInfo = await driver.getServerInfo();
        console.log('✅ [SUCCESS] 🕸️  Neo4j Graph Database is Connected!');
    } catch (err) {
        console.error('❌ [FAILED] 🕸️  Neo4j Connection Error:', err.message);
    }
};

testConnection();

module.exports = driver;