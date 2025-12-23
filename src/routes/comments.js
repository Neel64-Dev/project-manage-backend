import express from "express";
import { v4 as uuidv4 } from "uuid";
import {
  getComments,
  saveComments,
  getCommentsByTask,
} from "../controller/comments.js";
import { getTasks } from "../controller/tasks.js";
import { findProjectById } from "../controller/projects.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Get comments by task
router.get("/task/:taskId", authenticateToken, (req, res) => {
  try {
    const tasks = getTasks();
    const task = tasks.find((t) => t.id === req.params.taskId);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    const project = findProjectById(task.projectId);

    // Check access
    if (
      req.user.role !== "admin" &&
      project.createdBy !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const comments = getCommentsByTask(req.params.taskId);
    res.json({ comments });
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create comment
router.post("/", authenticateToken, (req, res) => {
  try {
    const { content, taskId, parentId = null } = req.body;

    if (!content || !taskId) {
      return res
        .status(400)
        .json({ error: "Content and task ID are required" });
    }

    const tasks = getTasks();
    const task = tasks.find((t) => t.id === taskId);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    const project = findProjectById(task.projectId);

    // Check access
    if (
      req.user.role !== "admin" &&
      project.createdBy !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const comment = {
      id: uuidv4(),
      content,
      taskId,
      parentId,
      authorId: req.user.id,
      authorName: req.user.name,
      createdAt: new Date().toISOString(),
    };

    const comments = getComments();
    comments.push(comment);
    saveComments(comments);

    res.status(201).json({ message: "Comment created successfully", comment });
  } catch (error) {
    console.error("Create comment error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete comment
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const comments = getComments();
    const commentIndex = comments.findIndex((c) => c.id === req.params.id);

    if (commentIndex === -1) {
      return res.status(404).json({ error: "Comment not found" });
    }

    const comment = comments[commentIndex];

    // Only comment author or admin can delete
    if (req.user.role !== "admin" && comment.authorId !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    comments.splice(commentIndex, 1);
    saveComments(comments);

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Delete comment error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
