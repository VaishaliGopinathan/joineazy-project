const express = require("express");
const { authMiddleware, role } = require("../middleware/auth");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();

router.use(authMiddleware);
router.use(role(["admin"]));

/* ===========================
   CREATE ASSIGNMENT
=========================== */
router.post("/assignments", async (req, res) => {
  const pool = req.app.locals.pool;
  const { title, description, due_date, onedrive_link, assign_to_all, groupIds = [] } = req.body;

  try {
    const id = uuidv4();

    await pool.query(
      `INSERT INTO assignments (id, title, description, due_date, onedrive_link, assign_to_all, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, title, description || null, due_date || null, onedrive_link || null, !!assign_to_all, req.user.id]
    );

    if (!assign_to_all) {
      for (let gid of groupIds) {
        await pool.query(
          "INSERT INTO assignment_groups (id, assignment_id, group_id) VALUES ($1, $2, $3)",
          [uuidv4(), id, gid]
        );
      }
    }

    res.json({ ok: true, id });
  } catch (err) {
    console.error("❌ Assignment creation error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   EDIT ASSIGNMENT
=========================== */
router.put("/assignments/:id", async (req, res) => {
  const pool = req.app.locals.pool;
  const id = req.params.id;
  const { title, description, due_date, onedrive_link, assign_to_all, groupIds = [] } = req.body;

  try {
    await pool.query(
      `UPDATE assignments 
       SET title=$1, description=$2, due_date=$3, onedrive_link=$4, assign_to_all=$5 
       WHERE id=$6`,
      [title, description, due_date, onedrive_link, assign_to_all, id]
    );

    // Reset group mapping
    await pool.query("DELETE FROM assignment_groups WHERE assignment_id=$1", [id]);

    if (!assign_to_all) {
      for (let gid of groupIds) {
        await pool.query(
          "INSERT INTO assignment_groups (id, assignment_id, group_id) VALUES ($1, $2, $3)",
          [uuidv4(), id, gid]
        );
      }
    }

    res.json({ ok: true });
  } catch (err) {
    console.error("❌ Assignment update error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   VIEW ASSIGNMENTS
=========================== */
router.get("/assignments", async (req, res) => {
  const pool = req.app.locals.pool;
  const q = `
    SELECT a.*,
      COALESCE(
        json_agg(DISTINCT jsonb_build_object('group_id', ag.group_id))
        FILTER (WHERE ag.group_id IS NOT NULL), '[]'
      ) AS assigned_groups
    FROM assignments a
    LEFT JOIN assignment_groups ag ON ag.assignment_id = a.id
    GROUP BY a.id
    ORDER BY a.created_at DESC;
  `;
  try {
    const { rows } = await pool.query(q);
    res.json(rows);
  } catch (err) {
    console.error("❌ Assignments fetch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   ANALYTICS COUNTS
=========================== */
router.get("/analytics", async (req, res) => {
  const pool = req.app.locals.pool;
  const q = `
    SELECT
      (SELECT count(*) FROM assignments) AS total_assignments,
      (SELECT count(*) FROM groups) AS total_groups,
      (SELECT count(*) FROM users WHERE role='student') AS total_students,
      (SELECT count(*) FROM submissions) AS total_confirmations;
  `;
  try {
    const { rows } = await pool.query(q);
    res.json(rows[0]);
  } catch (err) {
    console.error("❌ Analytics fetch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   ADMIN PROFILE
=========================== */
router.get("/profile", async (req, res) => {
  const pool = req.app.locals.pool;
  try {
    const { rows } = await pool.query(
      "SELECT id, name, email, role, created_at FROM users WHERE id = $1 AND role = 'admin'",
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Admin profile not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("❌ Error fetching admin profile:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ===========================
   SUBMISSIONS (GROUP + STUDENT WISE)
=========================== */
router.get("/submissions", async (req, res) => {
  const pool = req.app.locals.pool;
  try {
    const q = `
      SELECT
        a.id AS assignment_id,
        a.title AS assignment_title,
        g.id AS group_id,
        g.name AS group_name,
        u.id AS student_id,
        u.name AS student_name,
        u.email AS student_email,
        CASE
          WHEN s.id IS NOT NULL THEN 'Completed'
          ELSE 'Pending'
        END AS status,
        s.confirmed_at,
        s.file_path,
        s.submitted_by,
        s.group_id as submission_group_id
      FROM assignments a
      LEFT JOIN assignment_groups ag ON ag.assignment_id = a.id
      LEFT JOIN groups g ON g.id = ag.group_id
      LEFT JOIN group_members gm ON gm.group_id = g.id
      LEFT JOIN users u ON u.id = gm.user_id AND u.role = 'student'
      LEFT JOIN submissions s
        ON s.assignment_id = a.id
        AND (
          (s.group_id IS NOT NULL AND s.group_id = g.id)
          OR (s.submitted_by IS NOT NULL AND s.submitted_by = u.id)
        )
      WHERE (ag.group_id IS NOT NULL) OR a.assign_to_all = true
      ORDER BY a.title, g.name NULLS LAST, u.name NULLS LAST;
    `;

    const { rows } = await pool.query(q);
    res.json(rows);
  } catch (err) {
    console.error("❌ Submissions fetch error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
