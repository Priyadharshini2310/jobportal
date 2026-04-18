const fs = require('fs');
let c = fs.readFileSync('server/index.js', 'utf8');
c = c.replace(/\r\n/g, '\n');

// 1. Add PUT endpoint for headline
const anchor = "app.get('/api/skills'";
const newRoute = `
// PUT - Update headline & location
app.put('/api/user-profile/:userId/headline', async (req, res) => {
    try {
        const { headline, location } = req.body;
        const userId = req.params.userId;
        await mysqlDb.query(
            'UPDATE job_seekers SET headline = ?, current_location = ? WHERE user_id = ?',
            [headline || '', location || '', userId]
        );
        res.json({ success: true });
    } catch (err) {
        console.error('Headline update error:', err);
        res.status(500).send(err.message);
    }
});

`;
const idx = c.indexOf(anchor);
if (idx === -1) {
  console.log('ERROR: anchor not found');
  process.exit(1);
}
c = c.slice(0, idx) + newRoute + c.slice(idx);

// 2. Patch the GET to include headline column
const oldSelect = "SELECT u.first_name, u.last_name, u.email, js.current_location, js.seeker_id";
const newSelect = "SELECT u.first_name, u.last_name, u.email, js.current_location, js.seeker_id, COALESCE(js.headline, '') as headline";
c = c.replace(oldSelect, newSelect);

fs.writeFileSync('server/index.js', c, 'utf8');
console.log('Done!');
console.log('Has headline in GET:', c.includes('COALESCE(js.headline'));
console.log('Has headline PUT:', c.includes("user-profile/:userId/headline"));
