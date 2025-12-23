import express from "express";
import { v4 as uuidv4 } from "uuid";
import { getTasks, saveTasks, getTasksByProject } from "../controller/tasks.js";
import { findProjectById } from "../controller/projects.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Get tasks by project
router.get("/project/:projectId", authenticateToken, (req, res) => {
  try {
    const project = findProjectById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Check access
    if (
      req.user.role !== "admin" &&
      project.createdBy !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const tasks = getTasksByProject(req.params.projectId);
    res.json({ tasks });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create task
router.post("/", authenticateToken, (req, res) => {
  try {
    const {
      title,
      description,
      projectId,
      assigneeId,
      status = "todo",
    } = req.body;

    if (!title || !projectId) {
      return res
        .status(400)
        .json({ error: "Title and project ID are required" });
    }

    const project = findProjectById(projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    // Check access
    if (
      req.user.role !== "admin" &&
      project.createdBy !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const task = {
      id: uuidv4(),
      title,
      description: description || "",
      projectId,
      assigneeId: assigneeId || null,
      status,
      createdBy: req.user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const tasks = getTasks();
    tasks.push(task);
    saveTasks(tasks);

    res.status(201).json({ message: "Task created successfully", task });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Update task
router.put("/:id", authenticateToken, (req, res) => {
  try {
    const tasks = getTasks();
    const taskIndex = tasks.findIndex((t) => t.id === req.params.id);

    if (taskIndex === -1) {
      return res.status(404).json({ error: "Task not found" });
    }

    const task = tasks[taskIndex];
    const project = findProjectById(task.projectId);

    // Check permissions
    if (
      req.user.role !== "admin" &&
      project.createdBy !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    const { title, description, assigneeId, status } = req.body;

    tasks[taskIndex] = {
      ...task,
      title: title || task.title,
      description: description !== undefined ? description : task.description,
      assigneeId: assigneeId !== undefined ? assigneeId : task.assigneeId,
      status: status || task.status,
      updatedAt: new Date().toISOString(),
    };

    saveTasks(tasks);

    res.json({ message: "Task updated successfully", task: tasks[taskIndex] });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete task
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const tasks = getTasks();
    const taskIndex = tasks.findIndex((t) => t.id === req.params.id);

    if (taskIndex === -1) {
      return res.status(404).json({ error: "Task not found" });
    }

    const task = tasks[taskIndex];
    const project = findProjectById(task.projectId);

    // Check permissions
    if (
      req.user.role !== "admin" &&
      project.createdBy !== req.user.id &&
      !project.members.includes(req.user.id)
    ) {
      return res.status(403).json({ error: "Access denied" });
    }

    tasks.splice(taskIndex, 1);
    saveTasks(tasks);

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
