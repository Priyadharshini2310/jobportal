// server/index.js
const express = require('express');
const cors = require('cors');
const db = require('./db'); 

// ----------------------------------------------------
// ✅ FIX 1: Handle BigInt Crash (Crucial for COUNT queries)
// ----------------------------------------------------
BigInt.prototype.toJSON = function() { return Number(this) };

const app = express();
app.use(cors());
app.use(express.json());

// ----------------------------------------------------
// 1. GET ALL ACTIVE JOBS
// ----------------------------------------------------
// app.get('/api/jobs', async (req, res) => {
//     try {
//         const sql = `
//             SELECT j.job_id, j.job_title, j.employment_type, j.salary_min, j.salary_max, 
//                    c.company_name, c.logo_url, j.posted_date, j.location, j.remote_type
//             FROM jobs j
//             JOIN companies c ON j.company_id = c.company_id
//             WHERE j.status = 'active'
//             ORDER BY j.posted_date DESC
//         `;
//         const rows = await db.query(sql);
//         res.json(rows);
//     } catch (err) {
//         console.error("Jobs Error:", err);
//         res.status(500).send(err.message);
//     }
// });

// ----------------------------------------------------
// 1. GET ALL ACTIVE JOBS (With Search & Filter)
// ----------------------------------------------------
app.get('/api/jobs', async (req, res) => {
    try {
        const { q } = req.query; // Get search query from URL
        
        let sql = `
            SELECT DISTINCT j.job_id, j.job_title, j.employment_type, j.salary_min, j.salary_max, 
                   c.company_name, c.logo_url, j.posted_date, j.location, j.remote_type
            FROM jobs j
            JOIN companies c ON j.company_id = c.company_id
            LEFT JOIN job_skills js ON j.job_id = js.job_id
            LEFT JOIN skills s ON js.skill_id = s.skill_id
            WHERE j.status = 'active'
        `;

        const params = [];

        // If user searches, add filter logic
        if (q) {
            sql += ` AND (
                j.job_title LIKE ? OR 
                c.company_name LIKE ? OR 
                j.location LIKE ? OR
                s.skill_name LIKE ?
            )`;
            const term = `%${q}%`; // Search for partial matches
            params.push(term, term, term, term);
        }

        sql += ` ORDER BY j.posted_date DESC`;

        const rows = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error("Jobs Error:", err);
        res.status(500).send(err.message);
    }
});
// ----------------------------------------------------
// 2. GET JOB DETAILS + RICH COMPANY DATA
// ----------------------------------------------------
app.get('/api/jobs/:id', async (req, res) => {
    try {
        const jobId = req.params.id;

        // A. Get Job & Rich Company Info
        const jobSql = `
            SELECT 
                j.*, 
                c.company_name, 
                c.logo_url, 
                c.website, 
                c.industry, 
                c.company_size, 
                c.founded_year, 
                c.description as company_desc 
            FROM jobs j
            JOIN companies c ON j.company_id = c.company_id
            WHERE j.job_id = ${jobId}
        `;
        
        const jobResult = await db.query(jobSql);

        if (jobResult.length === 0) return res.status(404).json({ msg: 'Job not found' });

        // B. Get Required Skills (Linking job_skills -> skills)
        const skillsSql = `
            SELECT s.skill_name, js.requirement_level, js.min_proficiency
            FROM job_skills js
            JOIN skills s ON js.skill_id = s.skill_id
            WHERE js.job_id = ${jobId}
        `;
        const skillsResult = await db.query(skillsSql);

        // C. Combine and Send
        res.json({ ...jobResult[0], skills: skillsResult });

    } catch (err) {
        console.error("Job Details Error:", err);
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 3. GET RELATED JOBS (Skill-Based)
// ----------------------------------------------------
app.get('/api/jobs/:id/related', async (req, res) => {
    try {
        const currentJobId = req.params.id;
        const sql = `
            SELECT DISTINCT j.job_id, j.job_title, c.company_name, j.location, j.employment_type
            FROM jobs j
            JOIN job_skills js ON j.job_id = js.job_id
            JOIN companies c ON j.company_id = c.company_id
            WHERE js.skill_id IN (
                SELECT skill_id FROM job_skills WHERE job_id = ${currentJobId}
            )
            AND j.job_id != ${currentJobId}
            LIMIT 3
        `;
        const rows = await db.query(sql);
        res.json(rows);
    } catch (err) {
        console.error("Related Jobs Error:", err);
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 4. STATS (Dashboard)
// ----------------------------------------------------
app.get('/api/stats', async (req, res) => {
    try {
        const jobs = await db.query("SELECT COUNT(*) AS job_count FROM jobs WHERE status='active'");
        const companies = await db.query("SELECT COUNT(*) AS company_count FROM companies");
        
        res.json({
            activeJobs: jobs[0].job_count,
            companies: companies[0].company_count
        });
    } catch (err) {
        console.error("Stats Error:", err);
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 5. LOGIN (Updated for 'users' table schema)
// ----------------------------------------------------
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // ⚠️ Matches your specific columns: email, password_hash
        const sql = "SELECT * FROM users WHERE email = ? AND password_hash = ?";
        
        const result = await db.query(sql, [email, password]);
        
        if (result.length > 0) {
            res.json({ success: true, user: result[0] });
        } else {
            res.status(401).json({ success: false, message: "Invalid credentials" });
        }
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 6. RECOMMENDATIONS (The "Core 11" Logic)
// ✅ FIX 2: Added Salary & Date columns
// ----------------------------------------------------
app.get('/api/recommendations/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;

        // Logic: users -> job_seekers -> seeker_skills -> job_skills -> jobs
        const sql = `
            SELECT DISTINCT 
                j.job_id, j.job_title, c.company_name, j.location, j.employment_type,
                j.salary_min, j.salary_max, j.posted_date, -- <--- ADDED THESE
                COUNT(js.skill_id) as matching_skill_count
            FROM jobs j
            JOIN companies c ON j.company_id = c.company_id
            JOIN job_skills js ON j.job_id = js.job_id
            
            -- THE BRIDGE: Link Job Skills to User Skills
            JOIN seeker_skills ss ON js.skill_id = ss.skill_id
            JOIN job_seekers s ON ss.seeker_id = s.seeker_id
            
            WHERE s.user_id = ?
            GROUP BY j.job_id
            ORDER BY matching_skill_count DESC
            LIMIT 5
        `;
        const rows = await db.query(sql, [userId]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 7. APPLY FOR A JOB (New Endpoint)
// ✅ FIX 3: Enables the "Apply Now" button
// ----------------------------------------------------
app.post('/api/apply', async (req, res) => {
    try {
        const { userId, jobId } = req.body;

        // 1. Get Seeker ID from User ID
        const seekerSql = "SELECT seeker_id FROM job_seekers WHERE user_id = ?";
        const seekerRes = await db.query(seekerSql, [userId]);
        
        if (seekerRes.length === 0) {
            return res.status(400).json({ success: false, message: "User is not a job seeker" });
        }
        const seekerId = seekerRes[0].seeker_id;

        // 2. Check if already applied
        const checkSql = "SELECT * FROM applications WHERE job_id = ? AND seeker_id = ?";
        const checkRes = await db.query(checkSql, [jobId, seekerId]);
        
        if (checkRes.length > 0) {
            return res.json({ success: false, message: "You have already applied to this job." });
        }

        // 3. Submit Application
        const applySql = `
            INSERT INTO applications (job_id, seeker_id, status, match_score) 
            VALUES (?, ?, 'submitted', 0.00)
        `;
        await db.query(applySql, [jobId, seekerId]);

        res.json({ success: true, message: "Application submitted successfully!" });

    } catch (err) {
        console.error("Apply Error:", err);
        res.status(500).send(err.message);
    }
});
// ----------------------------------------------------
// 8. GET MY APPLICATIONS (Dashboard)
// ----------------------------------------------------
app.get('/api/my-applications/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const sql = `
            SELECT 
                a.application_id, 
                a.status, 
                a.applied_at, 
                j.job_title, 
                j.job_id,
                c.company_name, 
                c.logo_url,
                j.location,
                j.salary_min,
                j.salary_max
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            JOIN companies c ON j.company_id = c.company_id
            JOIN job_seekers s ON a.seeker_id = s.seeker_id
            WHERE s.user_id = ?
            ORDER BY a.applied_at DESC
        `;
        const rows = await db.query(sql, [userId]);
        res.json(rows);
    } catch (err) {
        console.error("My Apps Error:", err);
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 9. EMPLOYER DASHBOARD (View Applicants)
// ----------------------------------------------------
app.get('/api/employer/applications/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        // Logic: 
        // 1. Find which company this user (Employer) belongs to.
        // 2. Find all jobs posted by that company.
        // 3. Find all applications for those jobs.
        // 4. Join with User/Seeker tables to get candidate names.
        
        const sql = `
            SELECT 
                a.application_id, a.status, a.applied_at, a.match_score,
                j.job_title, 
                u.first_name, u.last_name, u.email,
                js.seeker_id, js.years_of_experience
            FROM employers e
            JOIN jobs j ON e.company_id = j.company_id
            JOIN applications a ON j.job_id = a.job_id
            JOIN job_seekers js ON a.seeker_id = js.seeker_id
            JOIN users u ON js.user_id = u.user_id
            WHERE e.user_id = ?
            ORDER BY a.applied_at DESC
        `;
        const rows = await db.query(sql, [userId]);
        res.json(rows);
    } catch (err) {
        console.error("Employer Dashboard Error:", err);
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 10. UPDATE APPLICATION STATUS (Accept/Reject)
// ----------------------------------------------------
app.post('/api/employer/update-status', async (req, res) => {
    try {
        const { applicationId, status } = req.body;
        const sql = "UPDATE applications SET status = ? WHERE application_id = ?";
        await db.query(sql, [status, applicationId]);
        res.json({ success: true, message: "Status updated successfully" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});
// ----------------------------------------------------
// 9. EMPLOYER DASHBOARD (View Applicants)
// ----------------------------------------------------
app.get('/api/employer/applications/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        // Logic: 
        // 1. Find which company this user (Employer) belongs to.
        // 2. Find all jobs posted by that company.
        // 3. Find all applications for those jobs.
        // 4. Join with User/Seeker tables to get candidate names.
        
        const sql = `
            SELECT 
                a.application_id, a.status, a.applied_at, a.match_score,
                j.job_title, 
                u.first_name, u.last_name, u.email,
                js.seeker_id, js.years_of_experience
            FROM employers e
            JOIN jobs j ON e.company_id = j.company_id
            JOIN applications a ON j.job_id = a.job_id
            JOIN job_seekers js ON a.seeker_id = js.seeker_id
            JOIN users u ON js.user_id = u.user_id
            WHERE e.user_id = ?
            ORDER BY a.applied_at DESC
        `;
        const rows = await db.query(sql, [userId]);
        res.json(rows);
    } catch (err) {
        console.error("Employer Dashboard Error:", err);
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 10. UPDATE APPLICATION STATUS (Accept/Reject)
// ----------------------------------------------------
app.post('/api/employer/update-status', async (req, res) => {
    try {
        const { applicationId, status } = req.body;
        const sql = "UPDATE applications SET status = ? WHERE application_id = ?";
        await db.query(sql, [status, applicationId]);
        res.json({ success: true, message: "Status updated successfully" });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 11. GET USER PROFILE (Skills & Experience)
// ----------------------------------------------------
app.get('/api/user-profile/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        // 1. Get Basic Info
        const userSql = `
            SELECT u.first_name, u.last_name, u.email, js.headline, js.current_location, js.seeker_id
            FROM users u
            JOIN job_seekers js ON u.user_id = js.user_id
            WHERE u.user_id = ?
        `;
        const userRows = await db.query(userSql, [userId]);
        if (userRows.length === 0) return res.status(404).send("User not found");
        const user = userRows[0];

        // 2. Get Skills
        const skillSql = `
            SELECT ss.seeker_skill_id, s.skill_name, ss.proficiency_level 
            FROM seeker_skills ss
            JOIN skills s ON ss.skill_id = s.skill_id
            WHERE ss.seeker_id = ?
        `;
        const skills = await db.query(skillSql, [user.seeker_id]);

        // 3. Get Experience
        const expSql = `
            SELECT * FROM work_experience WHERE seeker_id = ? ORDER BY start_date DESC
        `;
        const experience = await db.query(expSql, [user.seeker_id]);

        res.json({ user, skills, experience });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 12. GET ALL AVAILABLE SKILLS (For Dropdown)
// ----------------------------------------------------
app.get('/api/skills', async (req, res) => {
    try {
        const rows = await db.query("SELECT skill_id, skill_name FROM skills ORDER BY skill_name");
        res.json(rows);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 13. ADD SKILL TO PROFILE
// ----------------------------------------------------
app.post('/api/user-skills', async (req, res) => {
    try {
        const { seekerId, skillId, level } = req.body;
        // Check if exists
        const check = await db.query("SELECT * FROM seeker_skills WHERE seeker_id=? AND skill_id=?", [seekerId, skillId]);
        if (check.length > 0) return res.status(400).json({message: "Skill already added"});

        const sql = "INSERT INTO seeker_skills (seeker_id, skill_id, proficiency_level) VALUES (?, ?, ?)";
        await db.query(sql, [seekerId, skillId, level]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// ----------------------------------------------------
// 14. REMOVE SKILL FROM PROFILE
// ----------------------------------------------------
app.delete('/api/user-skills/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM seeker_skills WHERE seeker_skill_id = ?", [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`✅ ODBC Backend running on port ${PORT}`);
});