const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const mysqlDb = require('./db');         
const pgDb = require('./pgDb');    
const { Resume, Post, Otp, Conversation, Message, News, SavedItem } = require('./mongoDb');  
const neo4jDriver = require('./neo4jDb');


BigInt.prototype.toJSON = function() { return Number(this) };

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));


const verifyAdmin = async (req, res, next) => {
    const userId = req.headers.userid;
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized: Missing userid header."});
    try {
        const adminRes = await mysqlDb.query("SELECT is_admin FROM users WHERE user_id = ?", [userId]);
        if (adminRes.length === 0 || !adminRes[0].is_admin) {
             return res.status(403).json({ success: false, message: "Forbidden: Admin privileges strictly required."});
        }
        next();
    } catch(err) {
        console.error("Admin Auth Error", err);
        return res.status(500).json({ success: false, message: "Admin verification failed due to system error" });
    }
};


app.post('/api/apply', async (req, res) => {
    const neoSession = neo4jDriver.session();
    try {
        const { userId, jobId } = req.body;

        
        const seekerRes = await mysqlDb.query("SELECT seeker_id FROM job_seekers WHERE user_id = ?", [userId]);
        if (seekerRes.length === 0) return res.json({ success: false, message: "Not a registered job seeker." });
        
        
        const checkQuery = `
            MATCH (j:Job)
            WHERE j.jobId = $jobIdNum OR j.jobId = $jobIdStr
            OPTIONAL MATCH ()-[app:APPLIED_FOR]->(j)
            WITH j, sum(CASE WHEN toUpper(app.status) IN ['HIRED', 'ACCEPTED'] THEN 1 ELSE 0 END) AS hiredCount
            OPTIONAL MATCH (u:User {userId: $userId})-[existingApp:APPLIED_FOR]->(j)
            RETURN j.maxApplications AS maxApps, j.lastDateToApply AS deadline, hiredCount, existingApp IS NOT NULL AS hasApplied
        `;
        const checkResult = await neoSession.run(checkQuery, { jobIdNum: Number(jobId), jobIdStr: String(jobId), userId: String(userId) });
        
        if (checkResult.records.length === 0) return res.json({ success: false, message: "Job not found in Graph Database." });
        
        const record = checkResult.records[0];
        if (record.get('hasApplied')) return res.json({ success: false, message: "You have already applied for this job." });
        
        const maxApps = record.get('maxApps')?.low !== undefined ? record.get('maxApps').low : (Number(record.get('maxApps')) || 0);
        const hiredCount = record.get('hiredCount')?.low !== undefined ? record.get('hiredCount').low : (Number(record.get('hiredCount')) || 0);
        const deadline = record.get('deadline');

        if (maxApps > 0 && hiredCount >= maxApps) return res.json({ success: false, message: "This job has filled all available openings." });
        if (deadline && new Date() > new Date(deadline)) return res.json({ success: false, message: "The deadline for this job has passed." });

        const applyCypher = `
            MERGE (u:User {userId: $userId})
            WITH u
            MATCH (j:Job)
            WHERE j.jobId = $jobIdNum OR j.jobId = $jobIdStr
            
            OPTIONAL MATCH (j)-[:REQUIRES]->(reqSkill:Skill)
            WITH u, j, collect(reqSkill) AS reqSkills, count(reqSkill) AS totalReq
            
            OPTIONAL MATCH (u)-[:KNOWS]->(userSkill:Skill)
            WITH u, j, reqSkills, totalReq, collect(userSkill) AS userSkills
            
            WITH u, j, totalReq, [s IN reqSkills WHERE s IN userSkills] AS matchingSkills
            WITH u, j, 
                 CASE WHEN totalReq = 0 THEN 100 
                 ELSE toInteger((toFloat(size(matchingSkills)) / totalReq) * 100) END AS matchScore
                 
            CREATE (u)-[app:APPLIED_FOR { 
                status: 'SUBMITTED', 
                matchScore: matchScore, 
                appliedAt: $appliedAt 
            }]->(j)
            
            RETURN matchScore
        `;
        
        const applyResult = await neoSession.run(applyCypher, { 
            userId: String(userId), 
            jobIdNum: Number(jobId), 
            jobIdStr: String(jobId), 
            appliedAt: new Date().toISOString() 
        });

        const matchScore = applyResult.records[0].get('matchScore')?.low ?? applyResult.records[0].get('matchScore');

        res.json({ success: true, message: `Applied successfully! Match Score: ${matchScore}%`, score: matchScore });
        
    } catch (err) {
        console.error("Apply Error:", err); 
        res.json({ success: false, message: `Database Error: ${err.message}` });
    } finally { 
        await neoSession.close(); 
    }
});

// GET ALL JOBS
app.get('/api/jobs', async (req, res) => {
    try {
        const { q } = req.query;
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
        if (q) {
            sql += ` AND (j.job_title LIKE ? OR c.company_name LIKE ? OR j.location LIKE ? OR s.skill_name LIKE ?)`;
            const term = `%${q}%`;
            params.push(term, term, term, term);
        }
        sql += ` ORDER BY j.posted_date DESC`;
        const rows = await mysqlDb.query(sql, params);
        res.json(rows);
    } catch (err) { res.status(500).send(err.message); }
});

// JOB DETAILS
app.get('/api/jobs/:id', async (req, res) => {
    try {
        const jobId = req.params.id;
        const jobSql = `
            SELECT j.*, c.company_name, c.logo_url, c.website, c.industry, c.company_size, 
                   c.founded_year, c.description as company_desc 
            FROM jobs j JOIN companies c ON j.company_id = c.company_id WHERE j.job_id = ?`;
        const jobResult = await mysqlDb.query(jobSql, [jobId]);
        if (jobResult.length === 0) return res.status(404).json({ msg: 'Job not found' });

        const skillsSql = `
            SELECT s.skill_name, js.requirement_level, js.min_proficiency
            FROM job_skills js JOIN skills s ON js.skill_id = s.skill_id WHERE js.job_id = ?`;
        const skillsResult = await mysqlDb.query(skillsSql, [jobId]);

        res.json({ ...jobResult[0], skills: skillsResult });
    } catch (err) { res.status(500).send(err.message); }
});

// RELATED JOBS
app.get('/api/jobs/:id/related', async (req, res) => {
    try {
        const currentJobId = req.params.id;
        const sql = `
            SELECT DISTINCT j.job_id, j.job_title, c.company_name, j.location, j.employment_type
            FROM jobs j
            JOIN job_skills js ON j.job_id = js.job_id
            JOIN companies c ON j.company_id = c.company_id
            WHERE js.skill_id IN (SELECT skill_id FROM job_skills WHERE job_id = ?)
            AND j.job_id != ? LIMIT 3`;
        const rows = await mysqlDb.query(sql, [currentJobId, currentJobId]);
        res.json(rows);
    } catch (err) { res.status(500).send(err.message); }
});

// STATS
app.get('/api/stats', async (req, res) => {
    try {
        const jobs = await mysqlDb.query("SELECT COUNT(*) AS job_count FROM jobs WHERE status='active'");
        const companies = await mysqlDb.query("SELECT COUNT(*) AS company_count FROM companies");
        res.json({ activeJobs: jobs[0].job_count, companies: companies[0].company_count });
    } catch (err) { res.status(500).send(err.message); }
});

// AUTH: LOGIN
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const sql = "SELECT * FROM users WHERE email = ? AND password_hash = ?";
        const result = await mysqlDb.query(sql, [email, password]);
        if (result.length > 0) res.json({ success: true, user: result[0] });
        else res.status(401).json({ success: false, message: "Invalid credentials" });
    } catch (err) { res.status(500).send(err.message); }
});

// RECOMMENDATIONS
app.get('/api/recommendations/:userId', async (req, res) => {
    try {
        const sql = `
            SELECT DISTINCT j.job_id, j.job_title, c.company_name, j.location, j.employment_type,
                            j.salary_min, j.salary_max, j.posted_date, COUNT(js.skill_id) as matching_skill_count
            FROM jobs j
            JOIN companies c ON j.company_id = c.company_id
            JOIN job_skills js ON j.job_id = js.job_id
            JOIN seeker_skills ss ON js.skill_id = ss.skill_id
            JOIN job_seekers s ON ss.seeker_id = s.seeker_id
            WHERE s.user_id = ? GROUP BY j.job_id ORDER BY matching_skill_count DESC LIMIT 5`;
        const rows = await mysqlDb.query(sql, [req.params.userId]);
        res.json(rows);
    } catch (err) { res.status(500).send(err.message); }
});

// MY APPLICATIONS
app.get('/api/my-applications/:userId', async (req, res) => {
    try {
        const sql = `
            SELECT a.application_id, a.status, a.applied_at, j.job_title, j.job_id,
                   c.company_name, c.logo_url, j.location, j.salary_min, j.salary_max
            FROM applications a
            JOIN jobs j ON a.job_id = j.job_id
            JOIN companies c ON j.company_id = c.company_id
            JOIN job_seekers s ON a.seeker_id = s.seeker_id
            WHERE s.user_id = ? ORDER BY a.applied_at DESC`;
        const rows = await mysqlDb.query(sql, [req.params.userId]);
        res.json(rows);
    } catch (err) { res.status(500).send(err.message); }
});

// PROFILE & SKILLS & EXPERIENCE CRUD
app.get('/api/user-profile/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        const baseUserRes = await mysqlDb.query("SELECT * FROM users WHERE user_id = ?", [userId]);
        if (baseUserRes.length === 0) return res.status(404).send("User not found");
        const user = baseUserRes[0];

        if (user.user_type === 'employer') {
            // EXPLORER/HIRER FLOW
            const empSql = `
                SELECT e.employer_id, c.* 
                FROM employers e 
                JOIN companies c ON e.company_id = c.company_id 
                WHERE e.user_id = ?`;
            const empRows = await mysqlDb.query(empSql, [userId]);
            
            res.json({ 
                user: { ...user, headline: empRows[0]?.company_name || 'Employer' }, 
                company: empRows[0] || null,
                skills: [], 
                experience: [] 
            });
        } else {
            const seekerSql = `SELECT js.current_location, js.seeker_id, COALESCE(js.headline, '') as headline
                             FROM job_seekers js WHERE js.user_id = ?`;
            const seekerRows = await mysqlDb.query(seekerSql, [userId]);
            
            if (seekerRows.length === 0) {
                 return res.json({ user, skills: [], experience: [] });
            }
            
            const seeker = seekerRows[0];
            const skillSql = `SELECT ss.seeker_skill_id, s.skill_name, ss.proficiency_level 
                              FROM seeker_skills ss JOIN skills s ON ss.skill_id = s.skill_id WHERE ss.seeker_id = ?`;
            const skills = await mysqlDb.query(skillSql, [seeker.seeker_id]);

            const expSql = `SELECT * FROM work_experience WHERE seeker_id = ? ORDER BY start_date DESC`;
            const experience = await mysqlDb.query(expSql, [seeker.seeker_id]);

            res.json({ 
                user: { ...user, current_location: seeker.current_location, headline: seeker.headline, seeker_id: seeker.seeker_id }, 
                skills, 
                experience 
            });
        }
    } catch (err) { 
        console.error("Profile Fetch Error:", err);
        res.status(500).send(err.message); 
    }
});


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

app.get('/api/skills', async (req, res) => {
    const rows = await mysqlDb.query("SELECT skill_id, skill_name FROM skills ORDER BY skill_name");
    res.json(rows);
});

app.post('/api/user-skills', async (req, res) => {
    try {
        const { seekerId, skillName, level } = req.body;
        const searchSql = "SELECT skill_id FROM skills WHERE LOWER(skill_name) = LOWER(?)";
        const searchRes = await mysqlDb.query(searchSql, [skillName.trim()]);

        let skillId;
        if (searchRes.length > 0) {
            skillId = searchRes[0].skill_id;
        } else {
            await mysqlDb.query("INSERT INTO skills (skill_name, skill_category) VALUES (?, 'General')", [skillName.trim()]);
            const newSkill = await mysqlDb.query("SELECT skill_id FROM skills WHERE LOWER(skill_name) = LOWER(?)", [skillName.trim()]);
            skillId = newSkill[0].skill_id;
        }

        const checkSql = "SELECT * FROM seeker_skills WHERE seeker_id=? AND skill_id=?";
        const checkRes = await mysqlDb.query(checkSql, [seekerId, skillId]);
        if (checkRes.length > 0) {
            await mysqlDb.query("UPDATE seeker_skills SET proficiency_level=? WHERE seeker_id=? AND skill_id=?", [level, seekerId, skillId]);
        } else {
            await mysqlDb.query("INSERT INTO seeker_skills (seeker_id, skill_id, proficiency_level) VALUES (?, ?, ?)", [seekerId, skillId, level]);
        }
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

// EXPERIENCE CRUD
app.post('/api/experience', async (req, res) => {
    const { seekerId, jobTitle, company, startDate, endDate, isCurrent, description } = req.body;
    const sql = `INSERT INTO work_experience (seeker_id, job_title, company_name, start_date, end_date, is_current, description) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    await mysqlDb.query(sql, [seekerId, jobTitle, company, startDate, endDate, isCurrent, description]);
    res.json({ success: true });
});

app.delete('/api/experience/:id', async (req, res) => {
    await mysqlDb.query("DELETE FROM work_experience WHERE experience_id = ?", [req.params.id]);
    res.json({ success: true });
});

// EMPLOYER PORTAL
app.get('/api/employer/jobs/:userId', async (req, res) => {
    const sql = `SELECT j.* FROM jobs j JOIN employers e ON j.posted_by = e.employer_id WHERE e.user_id = ? ORDER BY j.posted_date DESC`;
    const rows = await mysqlDb.query(sql, [req.params.userId]);
    res.json(rows);
});

app.post('/api/jobs', async (req, res) => {
    const { userId, jobTitle, description, type, minSalary, maxSalary, location, remote } = req.body;
    const empRes = await mysqlDb.query("SELECT employer_id, company_id FROM employers WHERE user_id = ?", [userId]);
    if (!empRes.length) return res.status(403).send("Employer not found");
    const sql = `INSERT INTO jobs (company_id, posted_by, job_title, job_description, employment_type, salary_min, salary_max, location, remote_type, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`;
    await mysqlDb.query(sql, [empRes[0].company_id, empRes[0].employer_id, jobTitle, description, type, minSalary, maxSalary, location, remote]);
    res.json({ success: true });
});

app.delete('/api/jobs/:jobId', async (req, res) => {
    await mysqlDb.query("DELETE FROM jobs WHERE job_id = ?", [req.params.jobId]);
    res.json({ success: true });
});

// GET APPLICATIONS FOR EMPLOYER DASHBOARD
app.get('/api/employer/applications/:userId', async (req, res) => {
    const neoSession = neo4jDriver.session();
    try {
        const employerId = req.params.userId;

        
        const cypher = `
            MATCH (j:Job {employerId: $employerId})<-[app:APPLIED_FOR]-(u:User)
            RETURN u.userId AS candidateId, j.jobId AS jobId, j.jobTitle AS role, 
                   app.status AS status, app.matchScore AS matchScore, app.appliedAt AS appliedAt
            ORDER BY app.appliedAt DESC
        `;
        const neoResult = await neoSession.run(cypher, { employerId: String(employerId) });

        if (neoResult.records.length === 0) return res.json([]);

        
        const graphApplications = neoResult.records.map(record => ({
            candidateId: record.get('candidateId'),
            jobId: record.get('jobId')?.low !== undefined ? record.get('jobId').low : record.get('jobId'),
            role: record.get('role'),
            status: record.get('status'),
            matchScore: record.get('matchScore')?.low !== undefined ? record.get('matchScore').low : record.get('matchScore'),
            appliedAt: record.get('appliedAt')
        }));

        
        const userIds = graphApplications.map(app => app.candidateId);
        
        if (userIds.length > 0) {
            
            const placeholders = userIds.map(() => '?').join(',');
            const sql = `SELECT user_id, first_name, last_name, email FROM users WHERE user_id IN (${placeholders})`;
            
            const mysqlUsers = await mysqlDb.query(sql, userIds);

            
            const enrichedApps = graphApplications.map(app => {
                const userProfile = mysqlUsers.find(u => String(u.user_id) === String(app.candidateId));
                
                return {
                    user_id: app.candidateId,       
                    job_id: app.jobId,              
                    application_id: null,           
                    first_name: userProfile?.first_name || 'Unknown',
                    last_name: userProfile?.last_name || 'Candidate',
                    email: userProfile?.email || 'No email provided',
                    job_title: app.role,
                    status: app.status,
                    matchScore: app.matchScore
                };
            });

            res.json(enrichedApps);
        } else {
            res.json([]);
        }
    } catch (err) {
        console.error("Polyglot Apps Fetch Error:", err);
        res.status(500).json([]);
    } finally {
        await neoSession.close();
    }
});

app.get('/api/admin/stats', async (req, res) => {
    const users = await mysqlDb.query("SELECT COUNT(*) as c FROM users");
    const jobs = await mysqlDb.query("SELECT COUNT(*) as c FROM jobs");
    const companies = await mysqlDb.query("SELECT COUNT(*) as c FROM companies");
    const skills = await mysqlDb.query("SELECT COUNT(*) as c FROM skills");
    res.json({ users: users[0].c, jobs: jobs[0].c, companies: companies[0].c, skills: skills[0].c });
});

app.get('/api/admin/skill-maps', async (req, res) => {
    const sql = `SELECT r.relationship_id, p.skill_name as parent_skill, c.skill_name as child_skill, r.relationship_type
                 FROM skill_relationships r JOIN skills p ON r.skill_id_1 = p.skill_id JOIN skills c ON r.skill_id_2 = c.skill_id`;
    const rows = await mysqlDb.query(sql);
    res.json(rows);
});

// Mongo DB ROUTES (RESUMES & POSTS)//
// ====================================================
//    UNSTRUCTURED DATA ROUTES: MONGODB (POSTS & RESUMES)
// ====================================================

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, 
    auth: {
        user: 'priyadharshinivn.xyloinc.2024@gmail.com',
        pass: 'gyvgnwhlghvoofet' 
    },
    tls: {
        rejectUnauthorized: false
    }
});
// --- POSTS ARCHITECTURE ---

// 1. CREATE A NEW POST
app.post('/api/posts', async (req, res) => {
    try {
        const { userId, authorName, authorHeadline, content, media, poll } = req.body;
        
        const newPost = new Post({
            userId,
            authorName,
            authorHeadline,
            content,
            media: media || [],
            poll: poll || null
        });

        await newPost.save();
        res.json({ success: true, message: "Post published successfully!", post: newPost });
    } catch (err) {
        console.error("MongoDB Post Error:", err);
        res.status(500).json({ success: false, message: "Failed to create post." });
    }
});
// 3. TOGGLE LIKE ON A POST
app.post('/api/posts/:postId/like', async (req, res) => {
    try {
        const { userId } = req.body;
        const post = await Post.findById(req.params.postId);
        
        if (!post) return res.status(404).json({ success: false, message: "Post not found" });

        
        const hasLiked = post.likes.includes(userId);

        if (hasLiked) {
            
            post.likes = post.likes.filter(id => id !== userId);
        } else {
            
            post.likes.push(userId);
        }

        await post.save();
        res.json({ success: true, likes: post.likes });
    } catch (err) {
        console.error("Like Error:", err);
        res.status(500).json({ success: false, message: "Failed to toggle like." });
    }
});

// 4. VOTE ON A POLL
app.post('/api/posts/:postId/vote', async (req, res) => {
    try {
        const { optionIndex, userId } = req.body;
        const post = await Post.findById(req.params.postId);
        if (!post || !post.poll) return res.status(404).json({ success: false, message: "Poll not found" });

        
        post.poll.options.forEach(opt => {
            opt.votes = opt.votes.filter(id => id !== userId);
        });

        
        if (post.poll.options[optionIndex]) {
            post.poll.options[optionIndex].votes.push(userId);
        }

        await post.save();
        res.json({ success: true, post });
    } catch (err) {
        console.error("Vote Error:", err);
        res.status(500).json({ success: false });
    }
});
// 2. GET ALL POSTS (THE FEED)
app.get('/api/posts', async (req, res) => {
    try {
        
        const posts = await Post.find().sort({ createdAt: -1 });
        res.json(posts);
    } catch (err) {
        console.error("MongoDB Fetch Posts Error:", err);
        res.status(500).send("Failed to fetch feed.");
    }
});

// 2.1 GET SINGLE POST (FOR SHARING)
app.get('/api/posts/:postId', async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ success: false, message: "Post not found" });
        res.json(post);
    } catch (err) {
        console.error("MongoDB Fetch Post Error:", err);
        res.status(500).send("Failed to fetch post.");
    }
});

// 3. ADD A COMMENT (Demonstrating NoSQL Embedded Arrays)
app.post('/api/posts/:postId/comment', async (req, res) => {
    try {
        const { userId, userName, text } = req.body;
        
        
        const updatedPost = await Post.findByIdAndUpdate(
            req.params.postId,
            { $push: { comments: { userId, userName, text } } },
            { new: true }
        );
        
        res.json({ success: true, post: updatedPost });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to add comment." });
    }
});

// 4. EDIT A POST
app.put('/api/posts/:postId', async (req, res) => {
    try {
        const { content } = req.body;
        const updatedPost = await Post.findByIdAndUpdate(req.params.postId, { content: content }, { new: true });
        if(!updatedPost) return res.status(404).json({success:false, message:"Not found"});
        res.json({ success: true, post: updatedPost });
    } catch (err) { res.status(500).json({ success: false }); }
});

// 5. DELETE A POST
app.delete('/api/posts/:postId', async (req, res) => {
    try {
        await Post.findByIdAndDelete(req.params.postId);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false }); }
});

// 6. EDIT A COMMENT
app.put('/api/posts/:postId/comment/:commentId', async (req, res) => {
    try {
        const { text } = req.body;
        const updatedPost = await Post.findOneAndUpdate(
            { _id: req.params.postId, "comments._id": req.params.commentId },
            { $set: { "comments.$.text": text } },
            { new: true }
        );
        res.json({ success: true, post: updatedPost });
    } catch (err) { res.status(500).json({ success: false }); }
});

// --- EXISTING RESUME ROUTES ---
// ====================================================
//    RESUME ROUTES (MongoDB Document Storage)
// ====================================================

// 1. SAVE OR UPDATE RESUME (Flexible JSON + Base64 File)
app.post('/api/resume', async (req, res) => {
    try {
        const { userId, resumeData } = req.body;

        
        const savedResume = await Resume.findOneAndUpdate(
            { userId: userId }, 
            { ...resumeData, lastUpdated: Date.now() }, 
            { new: true, upsert: true }
        );

        res.json({ success: true, message: "Resume saved to MongoDB!", resume: savedResume });
    } catch (err) {
        console.error("MongoDB Save Error:", err);
        res.status(500).json({ success: false, message: "Failed to save unstructured resume data." });
    }
});

// 2. FETCH RESUME
app.get('/api/resume/:userId', async (req, res) => {
    try {
        const resume = await Resume.findOne({ userId: req.params.userId });
        
        if (!resume) {
            
            return res.json({});
        }
        
        res.json(resume);
    } catch (err) {
        console.error("MongoDB Fetch Error:", err);
        res.status(500).send("Database Error");
    }
});
app.post('/api/auth/send-otp', async (req, res) => {
    try {
        const { email, firstName } = req.body;

        
        const existingUser = await mysqlDb.query("SELECT * FROM users WHERE email = ?", [email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ success: false, message: "Email already registered." });
        }

        
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

        
        await Otp.findOneAndUpdate(
            { email }, 
            { otp: otpCode, createdAt: Date.now() }, 
            { upsert: true, returnDocument: 'after' }
        );

        // Send Email
        const mailOptions = {
            from: 'TalentSolutions <your-email@gmail.com>',
            to: email,
            subject: 'Your TalentSolutions Verification Code',
            html: `<h3>Hi ${firstName},</h3>
                   <p>Your verification code is: <b style="font-size: 24px; color: #0A66C2;">${otpCode}</b></p>
                   <p>This code will expire in 5 minutes.</p>`
        };

        await transporter.sendMail(mailOptions);
        res.json({ success: true, message: "OTP sent successfully!" });

    } catch (err) {
        console.error("OTP Error:", err);
        res.status(500).json({ success: false, message: "Failed to send OTP." });
    }
});

// 2. VERIFY OTP & CREATE USER ROUTE
app.post('/api/auth/verify-otp', async (req, res) => {
    try {
        const { email, otp, firstName, lastName, password, userType, companyName } = req.body;

        // 1. Verify OTP in MongoDB
        const validOtp = await Otp.findOne({ email, otp });
        if (!validOtp) {
            return res.status(400).json({ success: false, message: "Invalid or expired OTP." });
        }

        const role = userType === 'employer' ? 'employer' : 'job_seeker';

        // 2. Create user in MySQL
        await mysqlDb.query(
            "INSERT INTO users (email, password_hash, user_type, first_name, last_name) VALUES (?, ?, ?, ?, ?)",
            [String(email), String(password), role, String(firstName), String(lastName)] 
        );

        
        const userResult = await mysqlDb.query("SELECT * FROM users WHERE email = ?", [String(email)]);
        const newUser = userResult[0]; 
        const newUserId = newUser.user_id; 

        // 3. Create the appropriate profile link
        if (role === 'employer') {
            let compId = null;
            if (companyName) {
                
                const existingComp = await mysqlDb.query("SELECT company_id FROM companies WHERE company_name = ?", [String(companyName)]);
                if (existingComp.length > 0) {
                    compId = existingComp[0].company_id;
                } else {
                    await mysqlDb.query("INSERT INTO companies (company_name) VALUES (?)", [String(companyName)]);
                    const newComp = await mysqlDb.query("SELECT company_id FROM companies WHERE company_name = ? ORDER BY company_id DESC LIMIT 1", [String(companyName)]);
                    if (newComp.length > 0) compId = newComp[0].company_id;
                }
            }
            if (compId) {
                await mysqlDb.query("INSERT INTO employers (user_id, company_id) VALUES (?, ?)", [newUserId, compId]);
            } else {
                await mysqlDb.query("INSERT INTO employers (user_id) VALUES (?)", [newUserId]);
            }
        } else {
            await mysqlDb.query("INSERT INTO job_seekers (user_id) VALUES (?)", [newUserId]);
        }

        await Otp.deleteOne({ email });

        res.json({ success: true, message: "Signup successful!", user: newUser });

    } catch (err) {
        console.error("Signup Error:", err);
        res.status(500).json({ success: false, message: "Database error during signup." });
    }
});


// GET SMART GRAPH RECOMMENDATIONS 
app.get('/api/graph-recommendations/:userId', async (req, res) => {
    if (!neo4jDriver) return res.json({ success: false, data: [] });
    const session = neo4jDriver.session();
    
    try {
        const { userId } = req.params;
        const cypherQuery = `
            MATCH (u:User {userId: $userId})-[:KNOWS]->(userSkill:Skill)
            MATCH (j:Job)-[:REQUIRES]->(jobSkill:Skill)
            WHERE userSkill = jobSkill OR (userSkill)-[:IS_RELATED_TO]-(jobSkill)
            RETURN DISTINCT j
            LIMIT 10
        `;

        const result = await session.run(cypherQuery, { 
            userId: String(userId) 
        });
        
        
        const recommendations = result.records.map(record => {
            const node = record.get('j').properties;
            return {
                job_id: node.jobId?.low !== undefined ? node.jobId.low : node.jobId,
                job_title: node.jobTitle || 'Unknown Title',
                company_name: node.companyName || 'Unknown Company',
                location: node.location || 'Remote',
                remote_type: node.remoteType || 'Hybrid',
                employment_type: node.employmentType || 'Full-time'
            };
        });
        
        res.json({ success: true, data: recommendations });

    } catch (err) {
        console.error("Neo4j Recommendation Error:", err);
        res.json({ success: false, data: [] });
    } finally {
        await session.close();
    }
});

//   GET ALL JOBS FROM NEO4J (For the main Jobs feed)
// 1. GET ALL JOBS (For the Home Feed)
app.get('/api/graph-jobs', async (req, res) => {
    if (!neo4jDriver) return res.json([]);
    const session = neo4jDriver.session();
    try {
        const { q } = req.query;
        const today = new Date().toISOString().split('T')[0];

        // Filters out jobs where hiredCount >= maxApplications
        let cypherQuery = `
            MATCH (j:Job)
            OPTIONAL MATCH ()-[app:APPLIED_FOR]->(j)
            WITH j, sum(CASE WHEN toUpper(app.status) IN ['HIRED', 'ACCEPTED'] THEN 1 ELSE 0 END) AS hiredCount
            WHERE (j.lastDateToApply IS NULL OR j.lastDateToApply >= $today) AND
                  (j.maxApplications = 0 OR hiredCount < j.maxApplications)
            RETURN j
            LIMIT 50
        `;
        
        if (q) {
             cypherQuery = `
                MATCH (j:Job)
                OPTIONAL MATCH ()-[app:APPLIED_FOR]->(j)
                WITH j, sum(CASE WHEN toUpper(app.status) IN ['HIRED', 'ACCEPTED'] THEN 1 ELSE 0 END) AS hiredCount
                WHERE (toLower(j.jobTitle) CONTAINS toLower($q) OR toLower(j.companyName) CONTAINS toLower($q)) AND
                      (j.lastDateToApply IS NULL OR j.lastDateToApply >= $today) AND
                      (j.maxApplications = 0 OR hiredCount < j.maxApplications)
                RETURN j
                LIMIT 50
            `;
        }
        
        const result = await session.run(cypherQuery, { q: q ? q : '', today });
        const jobs = result.records.map(record => {
            const node = record.get('j').properties;
            return {
                job_id: node.jobId?.low !== undefined ? node.jobId.low : node.jobId,
                job_title: node.jobTitle || '', company_name: node.companyName || '',
                location: node.location || '', remote_type: node.remoteType || '',
                employment_type: node.employmentType || '', salary_min: node.salaryMin || '',
                salary_max: node.salaryMax || '', posted_date: node.postedDate || new Date().toISOString()
            };
        });
        res.json(jobs);
    } catch (err) {
        console.error("Feed Error:", err); res.json([]);
    } finally { await session.close(); }
});
//   GET APPLICATIONS FOR EMPLOYER DASHBOARD (From Neo4j)
app.get('/api/employer/applications/:employerId', async (req, res) => {
    if (!neo4jDriver) return res.json([]);
    const session = neo4jDriver.session();
    try {
        // Grabs the User, the Job, and the Application edge
        const cypherQuery = `
            MATCH (u:User)-[app:APPLIED_FOR]->(j:Job)
            RETURN u.userId AS candidateId, j.jobId AS jobId, j.jobTitle AS role, app.status AS status, app.matchScore AS matchScore
            ORDER BY app.matchScore DESC
        `;
        const result = await session.run(cypherQuery);
        
        const applications = result.records.map(record => ({
            candidateId: record.get('candidateId'),
            jobId: record.get('jobId')?.low !== undefined ? record.get('jobId').low : record.get('jobId'),
            role: record.get('role'),
            status: record.get('status'),
            matchScore: record.get('matchScore') !== null ? (record.get('matchScore').low || record.get('matchScore')) : 0
        }));
        res.json(applications);
    } catch (err) {
        console.error("Neo4j Fetch Applications Error:", err);
        res.json([]);
    } finally {
        await session.close();
    }
});

//   UPDATE APPLICATION STATUS IN NEO4J
//   +    POLYGLOT STATUS UPDATE (MySQL + Neo4j)
app.post('/api/employer/update-status', async (req, res) => {
    const { applicationId, candidateId, jobId, status } = req.body;
    const neoSession = neo4jDriver.session();
    
    try {
        if (applicationId) {
            let safeMysqlStatus = status.toLowerCase();
            if (safeMysqlStatus === 'hired') safeMysqlStatus = 'accepted';
            if (safeMysqlStatus === 'interview') safeMysqlStatus = 'reviewed';
            
            safeMysqlStatus = safeMysqlStatus.substring(0, 10);

            await mysqlDb.query(
                "UPDATE applications SET status = ? WHERE application_id = ?", 
                [safeMysqlStatus, applicationId]
            );
        }

        // 2.   Update Neo4j Graph (Keeps the real, exact status!)
        if (candidateId && jobId) {
            const cypherQuery = `
                MATCH (u:User {userId: $candidateId})-[app:APPLIED_FOR]->(j:Job {jobId: $jobId})
                SET app.status = $status
                RETURN app
            `;
            await neoSession.run(cypherQuery, { 
                candidateId: String(candidateId), 
                jobId: Number(jobId), 
                status: status.toUpperCase() 
            });
        }

        res.json({ success: true });
    } catch (err) {
        console.error("Polyglot Status Update Error:", err);
        res.json({ success: false });
    } finally {
        await neoSession.close();
    }
});
//   1. GET JOBS POSTED BY SPECIFIC EMPLOYER (From Neo4j)
app.get('/api/employer/graph-jobs/:employerId', async (req, res) => {
    if (!neo4jDriver) return res.json([]);
    const session = neo4jDriver.session();
    try {
        const { employerId } = req.params;
        
        const cypherQuery = `
            MATCH (j:Job {employerId: $employerId}) 
            OPTIONAL MATCH (u:User)-[app:APPLIED_FOR]->(j)
            RETURN j, count(app) AS applicantCount 
            ORDER BY j.postedDate DESC
        `;
        const result = await session.run(cypherQuery, { employerId: String(employerId) });
        
        const jobs = result.records.map(record => {
            const node = record.get('j').properties;
            const applicantCount = record.get('applicantCount').low; 

            return {
                job_id: node.jobId?.low !== undefined ? node.jobId.low : node.jobId,
                job_title: node.jobTitle || '',
                company_name: node.companyName || '',
                location: node.location || '',
                remote_type: node.remoteType || '',
                employment_type: node.employmentType || '',
                salary_min: node.salaryMin || '',
                salary_max: node.salaryMax || '',
                job_description: node.description || '',
                posted_date: node.postedDate || new Date().toISOString(),
                last_date_to_apply: node.lastDateToApply || null,
                max_applications: node.maxApplications?.low !== undefined ? node.maxApplications.low : (Number(node.maxApplications) || 0),
                applicant_count: applicantCount 
            };
        });
        res.json(jobs);
    } catch (err) {
        console.error("Neo4j Fetch Employer Jobs Error:", err);
        res.json([]);
    } finally {
        await session.close();
    }
});

//   2. CREATE A NEW JOB (In Neo4j)
app.post('/api/graph-jobs', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { jobTitle, description, location, minSalary, maxSalary, type, remote, userId, companyName, maxApplications, lastDateToApply } = req.body;
        const jobId = Date.now(); 
        const maxApps = Number(maxApplications) || 0;

        await session.run(`
            CREATE (j:Job {
                jobId: $jobId, jobTitle: $jobTitle, description: $description, location: $location, salaryMin: $minSalary, salaryMax: $maxSalary,
                employmentType: $type, remoteType: $remote, employerId: $userId, companyName: $companyName, maxApplications: $maxApps, lastDateToApply: $lastDateToApply, postedDate: $postedDate
            }) RETURN j
        `, {
            jobId: Number(jobId), jobTitle, description, location, minSalary: Number(minSalary) || 0, maxSalary: Number(maxSalary) || 0,
            type, remote, userId: String(userId), companyName: companyName || "TechCorp", maxApps, lastDateToApply: lastDateToApply || "", postedDate: new Date().toISOString()
        });

        await pgDb.query(`INSERT INTO jobs (job_id, max_applications, current_applications, status) VALUES ($1, $2, 0, 'active') ON CONFLICT DO NOTHING`, [jobId, maxApps]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false }); } finally { await session.close(); }
});

//   GET SINGLE JOB DETAILS (From Neo4j)
//   GET SINGLE JOB DETAILS (Fixed Type Mismatch)
app.get('/api/graph-jobs/:jobId', async (req, res) => {
    if (!neo4jDriver) return res.status(500).json({ message: "Graph DB Offline" });
    const session = neo4jDriver.session();
    try {
        const { jobId } = req.params;
        
        const jobCypher = `
            MATCH (j:Job)
            WHERE j.jobId = $jobIdNum OR j.jobId = $jobIdStr
            OPTIONAL MATCH ()-[app:APPLIED_FOR]->(j)
            WITH j, 
                 sum(CASE WHEN toUpper(app.status) IN ['HIRED', 'ACCEPTED'] THEN 1 ELSE 0 END) AS hiredCount
            RETURN j, hiredCount
        `;
        
        const jobResult = await session.run(jobCypher, { 
            jobIdNum: Number(jobId), 
            jobIdStr: String(jobId) 
        });
        
        if (jobResult.records.length === 0) return res.status(404).json({ message: "Job not found" });

        const record = jobResult.records[0];
        const node = record.get('j').properties;
        const hiredCount = record.get('hiredCount')?.low !== undefined ? record.get('hiredCount').low : (record.get('hiredCount') || 0);
        
        const safeMaxApps = node.maxApplications?.low !== undefined ? node.maxApplications.low : (Number(node.maxApplications) || 0);
        
        const remainingSpots = safeMaxApps > 0 ? (safeMaxApps - hiredCount) : 0;

        const jobData = {
            job_id: node.jobId?.low !== undefined ? node.jobId.low : node.jobId,
            job_title: node.jobTitle || '',
            company_name: node.companyName || '',
            location: node.location || '',
            remote_type: node.remoteType || '', 
            employment_type: node.employmentType || '',
            salary_min: node.salaryMin || '',
            salary_max: node.salaryMax || '',
            job_description: node.description || '',
            posted_date: node.postedDate || new Date().toISOString(),
            max_applications: safeMaxApps,
            remaining_openings: remainingSpots, 
            last_date_to_apply: node.lastDateToApply || null,
            employer_id: node.employerId || '',
            status: 'active'
        };

        // Close logic
        if ((jobData.last_date_to_apply && new Date() > new Date(jobData.last_date_to_apply)) || 
            (safeMaxApps > 0 && hiredCount >= safeMaxApps)) {
            jobData.status = 'closed';
        }

        const skillsCypher = `MATCH (j:Job)-[:REQUIRES]->(s:Skill) WHERE j.jobId = $jobIdNum OR j.jobId = $jobIdStr RETURN s.name AS skillName`;
        const skillsResult = await session.run(skillsCypher, { jobIdNum: Number(jobId), jobIdStr: String(jobId) });
        jobData.skills = skillsResult.records.map(record => ({ skill_name: record.get('skillName') }));

        res.json(jobData);
    } catch (err) {
        console.error("Fetch Job Error:", err);
        res.status(500).json({ message: "Error" });
    } finally {
        await session.close();
    }
});
//   EDIT AN EXISTING JOB (In Neo4j)
app.put('/api/graph-jobs/:jobId', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { jobId } = req.params;
        const { jobTitle, description, location, minSalary, maxSalary, type, remote, maxApplications, lastDateToApply } = req.body;
        await session.run(`
            MATCH (j:Job {jobId: $jobId})
            SET j.jobTitle = $jobTitle, j.description = $description, j.location = $location, j.salaryMin = $minSalary, j.salaryMax = $maxSalary, j.employmentType = $type,
                j.remoteType = $remote, j.maxApplications = $maxApplications, j.lastDateToApply = $lastDateToApply RETURN j
        `, {
            jobId: Number(jobId), jobTitle, description, location, minSalary: Number(minSalary) || 0, maxSalary: Number(maxSalary) || 0, 
            type, remote, maxApplications: Number(maxApplications) || 0, lastDateToApply: lastDateToApply || ""
        });
        
        try {
            await pgDb.query(`UPDATE jobs SET max_applications = $1 WHERE job_id = $2`, [Number(maxApplications) || 0, jobId]);
        } catch (pgErr) { 
            console.error("Postgres Sync Edit Error:", pgErr); 
        }

        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false }); } finally { await session.close(); }
});
//   4. DELETE A JOB (From Neo4j)
app.delete('/api/graph-jobs/:jobId', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        await session.run(`MATCH (j:Job {jobId: $jobId}) DETACH DELETE j`, { jobId: Number(req.params.jobId) });
        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false }); } finally { await session.close(); }
});
//   GET JOB SEEKER'S APPLICATIONS (From Neo4j)
app.get('/api/graph-applications/:userId', async (req, res) => {
    if (!neo4jDriver) return res.status(500).json([]);
    const session = neo4jDriver.session();
    try {
        const { userId } = req.params;
        
        // Find the User, traverse the APPLIED_FOR relationship, and grab the Job
        const cypherQuery = `
            MATCH (u:User {userId: $userId})-[app:APPLIED_FOR]->(j:Job)
            RETURN j, app
        `;
        const result = await session.run(cypherQuery, { userId: String(userId) });

        const applications = result.records.map(record => {
            const jobNode = record.get('j').properties;
            const appEdge = record.get('app').properties;

            return {
                job_id: jobNode.jobId?.low !== undefined ? jobNode.jobId.low : jobNode.jobId,
                job_title: jobNode.jobTitle || 'Unknown Role',
                company_name: jobNode.companyName || 'TechCorp',
                location: jobNode.location || '',
                remote_type: jobNode.remoteType || '',
                status: appEdge.status || 'SUBMITTED',
                // Neo4j timestamps can be complex, fallback to current if missing
                applied_at: appEdge.appliedAt?.low ? new Date(appEdge.appliedAt.low).toISOString() : new Date().toISOString()
            };
        });
        
        res.json(applications);
    } catch (err) {
        console.error("Neo4j Fetch User Apps Error:", err);
        res.json([]);
    } finally {
        await session.close();
    }
});
// ==========================================
//    PHASE 2: ADMIN & RBAC (MySQL + PostgreSQL)
// ==========================================

app.get('/api/admin/logs', verifyAdmin, async (req, res) => {
    try {
        const logsRes = await pgDb.query("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100");
        res.json(logsRes.rows);
    } catch (err) {
        res.status(500).json({ message: "Error fetching logs" });
    }
});

app.get('/api/admin/users', verifyAdmin, async (req, res) => {
    try {
        const usersRes = await mysqlDb.query("SELECT user_id, first_name, last_name, email, user_type, is_admin FROM users LIMIT 500");
        res.json(usersRes);
    } catch (err) {
        res.status(500).json({ message: "Error fetching users" });
    }
});

// Generic endpoint for messaging directory (Cold Start Fix)
app.get('/api/users', async (req, res) => {
    try {
        const usersRes = await mysqlDb.query("SELECT user_id, first_name, last_name, user_type FROM users LIMIT 100");
        res.json(usersRes);
    } catch (err) {
        res.status(500).json({ message: "Error fetching users" });
    }
});

// ==========================================
//   PHASE 3 & 4: GRAPH NETWORKING (Neo4j)
// ==========================================

app.get('/api/network/pending/:userId', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { userId } = req.params;
        const cypher = `
            MATCH (u:User)-[c:CONNECTED_TO]->(me:User {userId: $userId})
            WHERE c.status = 'PENDING'
            RETURN u.userId AS senderId
        `;
        const result = await session.run(cypher, { userId: String(userId) });
        const pendingIds = result.records.map(r => r.get('senderId'));
        
        if (pendingIds.length > 0) {
            const idsStr = pendingIds.join("','");
            const mysqlRes = await mysqlDb.query(`SELECT user_id, first_name, last_name, user_type FROM users WHERE user_id IN ('${idsStr}')`);
            return res.json(mysqlRes);
        }
        res.json([]);
    } catch (err) {
        res.status(500).json([]);
    } finally {
        await session.close();
    }
});

app.put('/api/network/accept', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { senderId, receiverId } = req.body;
        // Accept the inbound
        const cypher = `
            MATCH (u1:User {userId: $senderId})-[c:CONNECTED_TO]->(u2:User {userId: $receiverId})
            SET c.status = 'ACCEPTED'
            
            // Auto-create reverse link for true Graph connection
            MERGE (u2)-[c2:CONNECTED_TO]->(u1)
            ON CREATE SET c2.status = 'ACCEPTED', c2.createdAt = datetime()
            
            RETURN c
        `;
        await session.run(cypher, { senderId: String(senderId), receiverId: String(receiverId) });
        
        await pgDb.query(
            "INSERT INTO system_events (event_name, event_data) VALUES ($1, $2)",
            ['CONNECTION_ACCEPTED', JSON.stringify({ sender_id: senderId, receiver_id: receiverId })]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false });
    } finally {
        await session.close();
    }
});

app.get('/api/network/connections/count/:userId', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { userId } = req.params;
        // Count all ACCEPTED connections natively from graph
        const cypher = `
            MATCH (u:User {userId: $userId})-[c:CONNECTED_TO]-(other:User)
            WHERE c.status = 'ACCEPTED'
            RETURN count(other) AS total
        `;
        const result = await session.run(cypher, { userId: String(userId) });
        const count = result.records[0]?.get('total')?.low || result.records[0]?.get('total') || 0;
        res.json({ success: true, count });
    } catch (err) {
        res.status(500).json({ success: false, count: 0 });
    } finally {
        await session.close();
    }
});

app.get('/api/network/connections/:userId', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { userId } = req.params;
        const cypher = `
            MATCH (u:User {userId: $userId})-[c:CONNECTED_TO]-(other:User)
            WHERE c.status = 'ACCEPTED'
            RETURN other.userId AS connectedId
        `;
        const result = await session.run(cypher, { userId: String(userId) });
        const connectedIds = result.records.map(r => r.get('connectedId'));
        
        if (connectedIds.length > 0) {
            const idsStr = connectedIds.join("','");
            const mysqlRes = await mysqlDb.query(`SELECT user_id, first_name, last_name, user_type FROM users WHERE user_id IN ('${idsStr}')`);
            return res.json(mysqlRes);
        }
        res.json([]);
    } catch (err) {
        res.status(500).json([]);
    } finally {
        await session.close();
    }
});

app.put('/api/network/ignore', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { senderId, receiverId } = req.body;
        // Ignore the inbound by setting status to 'IGNORED'
        const cypher = `
            MATCH (u1:User {userId: $senderId})-[c:CONNECTED_TO]->(u2:User {userId: $receiverId})
            SET c.status = 'IGNORED'
            RETURN c
        `;
        await session.run(cypher, { senderId: String(senderId), receiverId: String(receiverId) });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false });
    } finally {
        await session.close();
    }
});

app.post('/api/network/connect', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { senderId, receiverId } = req.body;
        // Merge users and create connection
        const cypher = `
            MERGE (u1:User {userId: $senderId})
            MERGE (u2:User {userId: $receiverId})
            MERGE (u1)-[c:CONNECTED_TO]->(u2)
            ON CREATE SET c.status = 'PENDING', c.createdAt = datetime()
            RETURN c
        `;
        await session.run(cypher, { senderId: String(senderId), receiverId: String(receiverId) });
        
        // Log to PostgreSQL using the native system_events!
        await pgDb.query(
            "INSERT INTO system_events (event_name, event_data) VALUES ($1, $2)",
            ['CONNECTION_REQUEST', JSON.stringify({ sender_id: senderId, receiver_id: receiverId })]
        );

        res.json({ success: true, message: "Connection request sent!" });
    } catch (err) {
        console.error("Connect error:", err);
        res.status(500).json({ success: false });
    } finally {
        await session.close();
    }
});

app.get('/api/network/recommendations/:userId', async (req, res) => {
    const session = neo4jDriver.session();
    try {
        const { userId } = req.params;
        
        // 0. Get requester's type from MySQL
        const userTypeRes = await mysqlDb.query("SELECT user_type FROM users WHERE user_id = ?", [userId]);
        const requesterType = userTypeRes[0]?.user_type || 'job_seeker';

        // 1. Get ALL existing known connections (Pending or Accepted) to absolutely exclude them
        const existingConnsCypher = `
            MATCH (u:User {userId: $userId})-[c:CONNECTED_TO]-(other:User)
            RETURN other.userId AS existingId
        `;
        const existingResult = await session.run(existingConnsCypher, { userId: String(userId) });
        const existingIds = existingResult.records.map(r => r.get('existingId'));

        // 2. Triadic Closure Algorithm (Friends of Friends) + User Type Filtering
        // We filter Neo4j IDs then join with MySQL to check types
        const cypher = `
            MATCH (u:User {userId: $userId})-[:CONNECTED_TO]-(friend:User)-[:CONNECTED_TO]-(recommended:User)
            WHERE u <> recommended 
              AND NOT (u)-[:CONNECTED_TO]-(recommended)
            RETURN recommended.userId AS recommendedId, count(friend) AS mutualCount
            ORDER BY mutualCount DESC LIMIT 20
        `;
        const result = await session.run(cypher, { userId: String(userId) });
        const initialRecommendedIds = result.records.map(r => String(r.get('recommendedId')));
        
        let results = [];
        if (initialRecommendedIds.length > 0) {
            const idsStr = initialRecommendedIds.join("','");
            // BROADENED: Fetch anyone from Neo4j results, regardless of type
            const mysqlRes = await mysqlDb.query(`SELECT user_id, first_name, last_name, user_type FROM users WHERE user_id IN ('${idsStr}')`);
            results = mysqlRes;
        }

        if (results.length < 10) {
            const remaining = 10 - results.length;
            const currentRecIds = results.map(r => String(r.user_id));
            const excludeIds = [String(userId), ...currentRecIds, ...existingIds].join("','");
            
            // RECOMMENDATION HEURISTIC:
            // - Seekers should see other Seekers (Peers) AND Employers (Recruiters)
            // - Employers should see other Employers (Partners) AND Seekers (Candidates)
            const fallbackRes = await mysqlDb.query(
                `SELECT user_id, first_name, last_name, user_type FROM users 
                 WHERE user_id NOT IN ('${excludeIds}') 
                 ORDER BY (user_type = ?) DESC, RAND() LIMIT ${remaining}`,
                [requesterType]
            );
            results = [...results, ...fallbackRes];
        }

        return res.json(results);
    } catch (err) {
         console.error("Recommendations error", err);
         res.status(500).json([]);
    } finally {
         await session.close();
    }
});

// ==========================================
//    PHASE 4: SCHEMA-LESS MESSAGING (MongoDB)
// ==========================================

app.post('/api/messages/send', async (req, res) => {
    try {
        const { senderId, receiverId, text, mediaUrl, mediaType } = req.body;
        
        // Find or create conversation
        let conv = await Conversation.findOne({ participants: { $all: [senderId, receiverId] } });
        if (!conv) {
            conv = await Conversation.create({ participants: [senderId, receiverId] });
        }
        
        // Insert message
        const msg = await Message.create({
            conversationId: conv._id,
            senderId,
            text,
            mediaUrl,
            mediaType
        });
        
        conv.lastMessageText = text || 'Sent an attachment';
        conv.lastMessageAt = new Date();
        await conv.save();
        
        // Log to PostgreSQL Event System automatically
        await pgDb.query(
            "INSERT INTO system_events (event_name, event_data) VALUES ($1, $2)",
            ['MESSAGE_SENT', JSON.stringify({ sender_id: senderId, receiver_id: receiverId })]
        );

        res.json({ success: true, message: msg });
    } catch (err) {
        console.error("Messaging Error", err);
        res.status(500).json({ success: false });
    }
});

app.get('/api/messages/:userId', async (req, res) => {
    try {
        const convs = await Conversation.find({ participants: parseInt(req.params.userId) }).sort('-lastMessageAt');
        res.json(convs);
    } catch (err) {
        res.status(500).json([]);
    }
});

app.get('/api/messages/thread/:conversationId', async (req, res) => {
    try {
        const messages = await Message.find({ conversationId: req.params.conversationId }).sort('createdAt');
        res.json(messages);
    } catch(err) { res.status(500).json([]); }
});

app.put('/api/messages/:messageId', async (req, res) => {
    try {
        const { text } = req.body;
        const msg = await Message.findById(req.params.messageId);
        if (!msg) return res.status(404).json({ success: false });
        
        const hoursDiff = Math.abs(new Date() - new Date(msg.createdAt)) / 36e5;
        if (hoursDiff > 24) return res.status(403).json({ success: false, message: "Exceeded 24h edit window" });
        if (msg.isDeleted) return res.status(403).json({ success: false, message: "Cannot edit deleted message" });
        
        msg.text = text;
        msg.isEdited = true;
        await msg.save();
        
        await pgDb.query(
            "INSERT INTO system_events (event_name, event_data) VALUES ($1, $2)",
            ['MESSAGE_EDITED', JSON.stringify({ message_id: msg._id })]
        );

        res.json({ success: true, message: msg });
    } catch(err) { res.status(500).json({ success: false }); }
});

app.delete('/api/messages/:messageId', async (req, res) => {
    try {
        const msg = await Message.findById(req.params.messageId);
        if (!msg) return res.status(404).json({ success: false });
        
        const hoursDiff = Math.abs(new Date() - new Date(msg.createdAt)) / 36e5;
        if (hoursDiff > 24) return res.status(403).json({ success: false, message: "Exceeded 24h delete window" });
        
        msg.text = "This message was deleted";
        msg.isDeleted = true;
        msg.mediaUrl = null;
        await msg.save();
        
        await pgDb.query(
            "INSERT INTO system_events (event_name, event_data) VALUES ($1, $2)",
            ['MESSAGE_DELETED', JSON.stringify({ message_id: msg._id })]
        );

        res.json({ success: true, message: msg });
    } catch(err) { res.status(500).json({ success: false }); }
});

// ----------------------------------------------------
//    PHASE 5: MONGODB AGGREGATION PIPELINES (Analytics)
// ----------------------------------------------------
app.get('/api/user-analytics/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        
        const stats = await Post.aggregate([
            { $match: { userId: Number(userId) } },
            
            { $project: { 
                userId: 1, 
                likeCount: { $cond: { if: { $isArray: "$likes" }, then: { $size: "$likes" }, else: 0 } },
                commentCount: { $cond: { if: { $isArray: "$comments" }, then: { $size: "$comments" }, else: 0 } }
            } },
            
            { $group: { 
                _id: "$userId", 
                totalPosts: { $sum: 1 }, 
                avgLikes: { $avg: "$likeCount" },
                totalComments: { $sum: "$commentCount" }
            } }
        ]);

        if (stats.length === 0) {
            return res.json({ totalPosts: 0, avgLikes: 0, totalComments: 0 });
        }

        res.json(stats[0]);
    } catch (err) {
        console.error("Aggregation Error:", err);
        res.status(500).json({ success: false, message: "Failed to fetch analytics" });
    }
});

// ----------------------------------------------------
//    PHASE 6: ADMIN MANAGEMENT (Full Privileges)
// ----------------------------------------------------

// GET all users (MySQL)
app.get('/api/admin/users', verifyAdmin, async (req, res) => {
    try {
        const users = await mysqlDb.query("SELECT user_id, first_name, last_name, email, user_type, created_at FROM users ORDER BY created_at DESC");
        res.json(users);
    } catch (err) { res.status(500).json([]); }
});

// DELETE a user (MySQL)
app.delete('/api/admin/users/:id', verifyAdmin, async (req, res) => {
    try {
        await mysqlDb.query("DELETE FROM users WHERE user_id = ?", [req.params.id]);
        res.json({ success: true, message: "User deleted successfully" });
    } catch (err) { res.status(500).json({ success: false }); }
});

// GET all posts (MongoDB)
app.get('/api/admin/posts', verifyAdmin, async (req, res) => {
    try {
        const posts = await Post.find().sort('-createdAt').limit(100);
        res.json(posts);
    } catch (err) { res.status(500).json([]); }
});

// DELETE a post (MongoDB)
app.delete('/api/admin/posts/:id', verifyAdmin, async (req, res) => {
    try {
        await Post.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Post deleted successfully" });
    } catch (err) { res.status(500).json({ success: false }); }
});

// ----------------------------------------------------
//    PHASE 7: NEWS SYSTEM (MongoDB Powered)
// ----------------------------------------------------
app.get('/api/news', async (req, res) => {
    try {
        const news = await News.find().sort({ createdAt: -1 });
        res.json(news);
    } catch (err) { 
        console.error("News Fetch Error:", err);
        res.status(500).json([]); 
    }
});

// GET NEWS RECOMMENDATIONS
app.get('/api/news/recommendations/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        const seekerRes = await mysqlDb.query("SELECT seeker_id FROM job_seekers WHERE user_id = ?", [userId]);
        if (seekerRes.length === 0) {
             const fallback = await News.find().limit(3);
             return res.json(fallback);
        }
        
        const skillsRes = await mysqlDb.query("SELECT s.skill_name FROM seeker_skills ss JOIN skills s ON ss.skill_id = s.skill_id WHERE ss.seeker_id = ?", [seekerRes[0].seeker_id]);
        const userSkills = skillsRes.map(s => s.skill_name.toLowerCase());


        let recommended = await News.find({
            $or: [
                { skills: { $in: userSkills } },
                { category: 'Top Story' }
            ]
        }).limit(5);

        if (recommended.length === 0) {
            recommended = await News.find().limit(5);
        }

        res.json(recommended);
    } catch (err) { res.status(500).json([]); }
});

// ----------------------------------------------------
//    PHASE 8: BOOKMARKS & SHARING
// ----------------------------------------------------
app.post('/api/save', async (req, res) => {
    try {
        const { userId, targetId, targetType } = req.body;
        const saved = await SavedItem.findOneAndUpdate(
            { userId, targetId, targetType },
            { userId, targetId, targetType },
            { upsert: true, new: true }
        );
        res.json({ success: true, saved });
    } catch (err) { res.status(500).json({ success: false }); }
});

app.post('/api/unsave', async (req, res) => {
    try {
        const { userId, targetId } = req.body;
        await SavedItem.findOneAndDelete({ userId, targetId });
        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false }); }
});

app.get('/api/saved/:userId', async (req, res) => {
    try {
        const saved = await SavedItem.find({ userId: req.params.userId });
        res.json(saved);
    } catch (err) { res.status(500).json([]); }
});

// ----------------------------------------------------
// SERVER START
// ----------------------------------------------------
const PORT = 3001;
app.listen(PORT, () => {
    console.log(` Modern DBMS Polyglot Backend running on port ${PORT}`);
    console.log(`   Operational Data: MySQL (via ODBC)`);
    console.log(` Logic Engine: PostgreSQL (via pg-driver)`);
});