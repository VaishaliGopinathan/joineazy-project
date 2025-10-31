const getIndividualProgress = async (req, res) => {
  try {
    const studentId = req.user.id; // from JWT token
    if (!studentId) return res.status(400).json({ message: "Missing student ID" });

    const submissions = await Submission.find({ student: studentId });
    const totalAssignments = await Assignment.countDocuments();

    const completed = submissions.length;
    const pending = totalAssignments - completed;
    const percent = totalAssignments > 0 ? ((completed / totalAssignments) * 100).toFixed(1) : 0;

    res.json([
      {
        student_name: req.user.name,
        total_assignments: totalAssignments,
        completed_assignments: completed,
        group_name: req.user.groupName || "No group",
      },
    ]);
  } catch (err) {
    console.error("Error fetching individual progress:", err);
    res.status(500).json({ message: "Server error" });
  }
};
