const db = require('./db.js');
(async () => { 
  const res = await db.query("SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.columns WHERE TABLE_NAME IN ('companies', 'employers');"); 
  const fs = require('fs');
  fs.writeFileSync('schema.json', JSON.stringify(res, null, 2));
})();
