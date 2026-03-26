const express = require("express");
const supabase = require("../config/supabase");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.use(authMiddleware);

router.get("/", async (req, res) => {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    const { data, error } = await supabase
      .from("tasks")
      .select("id, title, status, user_id, created_at")
      .eq("user_id", req.user.userId)
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({ message: "Failed to fetch tasks" });
    }

    return res.status(200).json({ tasks: data || [] });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    const { title } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert([{ title: title.trim(), user_id: req.user.userId, status: "todo" }])
      .select("id, title, status, user_id, created_at")
      .single();

    if (error) {
      return res.status(500).json({ message: "Failed to create task" });
    }

    return res.status(201).json({ task: data });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
