const db = require('./db.js');
(async () => { 
  const res = await db.query("SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.columns WHERE table_schema = 'job_portal' AND TABLE_NAME IN ('companies', 'employers');"); 
  console.log(res); 
})();
