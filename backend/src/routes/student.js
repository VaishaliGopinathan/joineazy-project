const express = require('express');
const { authMiddleware, role } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const router = express.Router();

router.use(authMiddleware);
router.use(role(['student']));

/* ==============================
   🧩 GROUP CREATION
============================== */
router.post('/groups', async (req, res) => {
  const pool = req.app.locals.pool;
  const { name, memberEmails = [] } = req.body;
  const ownerId = req.user.id;

  try {
    const gid = uuidv4();

    await pool.query(
      'INSERT INTO groups (id, name, owner_id) VALUES ($1, $2, $3)',
      [gid, name, ownerId]
    );

    await pool.query(
      'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)',
      [gid, ownerId]
    );

    for (let email of memberEmails) {
      const { rows } = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
      if (rows.length) {
        await pool.query(
          'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [gid, rows[0].id]
        );
      }
    }

    res.json({ ok: true, message: 'Group created successfully', group_id: gid });
  } catch (err) {
    console.error('❌ Error creating group:', err);
    res.status(500).json({ error: 'Server error while creating group' });
  }
});

/* ==============================
   👥 JOIN GROUP
============================== */
router.post('/groups/:groupId/join', async (req, res) => {
  const pool = req.app.locals.pool;
  const { groupId } = req.params;
  const userId = req.user.id;

  try {
    await pool.query(
      'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [groupId, userId]
    );
    res.json({ ok: true, message: 'Joined group successfully' });
  } catch (err) {
    console.error('❌ Error joining group:', err);
    res.status(500).json({ error: 'Server error while joining group' });
  }
});

/* ==============================
   📋 LIST MY GROUPS
============================== */
router.get('/groups', async (req, res) => {
  const pool = req.app.locals.pool;
  const userId = req.user.id;

  try {
    const q = `
      SELECT g.*, json_agg(json_build_object('id', u.id, 'name', u.name, 'email', u.email)) AS members
      FROM groups g
      JOIN group_members gm ON gm.group_id = g.id
      JOIN users u ON u.id = gm.user_id
      WHERE g.id IN (SELECT group_id FROM group_members WHERE user_id = $1)
      GROUP BY g.id
    `;
    const { rows } = await pool.query(q, [userId]);
    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching groups:', err);
    res.status(500).json({ error: 'Server error while fetching groups' });
  }
});

/* ==============================
   📘 GET ASSIGNMENTS (with submission status)
============================== */
router.get('/assignments', async (req, res) => {
  const pool = req.app.locals.pool;
  const userId = req.user.id;

  try {
    const q = `
      SELECT 
        a.*,
        CASE 
          WHEN s.id IS NOT NULL THEN true 
          ELSE false 
        END AS submitted
      FROM assignments a
      LEFT JOIN submissions s 
        ON s.assignment_id = a.id
        AND (
          s.submitted_by = $1 
          OR s.group_id IN (SELECT group_id FROM group_members WHERE user_id = $1)
        )
      WHERE a.assign_to_all = true
         OR a.id IN (
            SELECT ag.assignment_id 
            FROM assignment_groups ag
            WHERE ag.group_id IN (
              SELECT group_id FROM group_members WHERE user_id = $1
            )
         )
      GROUP BY a.id, s.id
      ORDER BY a.due_date ASC
    `;
    const { rows } = await pool.query(q, [userId]);
    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching assignments:', err);
    res.status(500).json({ error: 'Server error while fetching assignments' });
  }
});

/* ==============================
   📤 SUBMIT ASSIGNMENT (with File)
============================== */
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('📂 Created uploads folder at:', uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

router.post(
  '/assignments/:assignmentId/submit',
  upload.single('file'),
  async (req, res) => {
    const pool = req.app.locals.pool;
    const { assignmentId } = req.params;
    const { groupId, type } = req.body;
    const userId = req.user.id;

    console.log('📥 Submission Body:', req.body);
    console.log('📎 Uploaded File:', req.file?.path);

    if (!req.file) {
      return res.status(400).json({ error: 'PDF file is required.' });
    }

    try {
      const submissionId = uuidv4();

      if (type === 'group') {
        if (!groupId) {
          return res.status(400).json({ error: 'Group ID required for group submission' });
        }

        await pool.query(
          `INSERT INTO submissions (id, assignment_id, group_id, confirmed_by, file_path)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT DO NOTHING`,
          [submissionId, assignmentId, groupId, userId, req.file.path]
        );
      } else {
        await pool.query(
          `INSERT INTO submissions (id, assignment_id, submitted_by, file_path)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT DO NOTHING`,
          [submissionId, assignmentId, userId, req.file.path]
        );
      }

      res.json({ ok: true, message: '✅ Assignment submitted successfully!' });
    } catch (err) {
      console.error('❌ Error submitting assignment:', err.message);
      res.status(500).json({ error: 'Server error while submitting assignment' });
    }
  }
);

/* ==============================
   👤 STUDENT PROFILE
============================== */
router.get('/profile', async (req, res) => {
  const pool = req.app.locals.pool;
  const userId = req.user.id;

  try {
    const userQ = 'SELECT id, name, email, role FROM users WHERE id=$1';
    const groupCountQ =
      'SELECT COUNT(DISTINCT group_id) AS groups_joined FROM group_members WHERE user_id=$1';
    const submissionCountQ =
      'SELECT COUNT(*) AS submissions_made FROM submissions WHERE submitted_by=$1';

    const [userRes, groupRes, subRes] = await Promise.all([
      pool.query(userQ, [userId]),
      pool.query(groupCountQ, [userId]),
      pool.query(submissionCountQ, [userId]),
    ]);

    const profile = {
      ...userRes.rows[0],
      groups_joined: groupRes.rows[0].groups_joined,
      submissions_made: subRes.rows[0].submissions_made,
    };

    res.json(profile);
  } catch (err) {
    console.error('❌ Error fetching student profile:', err);
    res.status(500).json({ error: 'Server error while fetching student profile' });
  }
});

/* ==============================
   📊 GROUP PROGRESS
============================== */
router.get('/group-progress', async (req, res) => {
  const pool = req.app.locals.pool;
  const userId = req.user.id;

  try {
    const q = `
      SELECT 
        g.name AS group_name,
        COUNT(DISTINCT a.id) AS total_assignments,
        COUNT(DISTINCT s.id) AS confirmed_submissions
      FROM groups g
      JOIN group_members gm ON gm.group_id = g.id
      LEFT JOIN assignment_groups ag ON ag.group_id = g.id
      LEFT JOIN assignments a ON a.id = ag.assignment_id
      LEFT JOIN submissions s ON s.assignment_id = a.id AND s.group_id = g.id
      WHERE gm.user_id = $1
      GROUP BY g.name
      ORDER BY g.name
    `;
    const { rows } = await pool.query(q, [userId]);
    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching group progress:', err);
    res.status(500).json({ error: 'Server error while fetching group progress' });
  }
});


/* ==============================
   📈 INDIVIDUAL PROGRESS
============================== */
router.get('/individual-progress', async (req, res) => {
  const pool = req.app.locals.pool;
  const userId = req.user.id;

  try {
    const q = `
      SELECT 
        COUNT(DISTINCT a.id) AS total_assignments,
        COUNT(DISTINCT s.id) AS submissions_done
      FROM assignments a
      LEFT JOIN submissions s 
        ON s.assignment_id = a.id 
        AND s.submitted_by = $1
      WHERE a.assign_to_all = true
         OR a.id IN (
            SELECT ag.assignment_id 
            FROM assignment_groups ag
            WHERE ag.group_id IN (
              SELECT group_id FROM group_members WHERE user_id = $1
            )
         )
    `;
    const { rows } = await pool.query(q, [userId]);

    const total = rows[0].total_assignments || 0;
    const done = rows[0].submissions_done || 0;
    const percent = total > 0 ? ((done / total) * 100).toFixed(1) : 0;

    res.json({
      total_assignments: total,
      submissions_done: done,
      progress_percent: percent,
    });
  } catch (err) {
    console.error("❌ Error fetching individual progress:", err);
    res.status(500).json({ error: "Server error while fetching individual progress" });
  }
});
module.exports = router;
