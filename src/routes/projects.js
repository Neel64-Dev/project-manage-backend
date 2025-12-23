import express from "express";
import { v4 as uuidv4 } from "uuid";
import {
  getProjects,
  saveProjects,
  findProjectById,
} from "../controller/projects.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Get all projects
router.get("/", authenticateToken, (req, res) => {
  try {
    const projects = getProjects();

    // Regular users only see their projects, admins see all
    const userProjects =
      req.user.role === "admin"
        ? projects
        : projects.filter(
            (p) =>
              p.createdBy === req.user.id || p.members.includes(req.user.id)
          );

    res.json({ projects: userProjects });
  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get project by ID
router.get("/:id", authenticateToken, (req, res) => {
  try {
    const project = findProjectById(req.params.id);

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

    res.json({ project });
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create project
router.post("/", authenticateToken, (req, res) => {
  try {
    const { name, description, deadline } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Project name is required" });
    }

    const project = {
      id: uuidv4(),
      name,
      description: description || "",
      deadline: deadline || null,
      createdBy: req.user.id,
      members: [req.user.id],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const projects = getProjects();
    projects.push(project);
    saveProjects(projects);

    res.status(201).json({ message: "Project created successfully", project });
  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Update project
router.put("/:id", authenticateToken, (req, res) => {
  try {
    const projects = getProjects();
    const projectIndex = projects.findIndex((p) => p.id === req.params.id);

    if (projectIndex === -1) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = projects[projectIndex];

    // Check permissions
    if (req.user.role !== "admin" && project.createdBy !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const { name, description, deadline } = req.body;

    projects[projectIndex] = {
      ...project,
      name: name || project.name,
      description:
        description !== undefined ? description : project.description,
      deadline: deadline !== undefined ? deadline : project.deadline,
      updatedAt: new Date().toISOString(),
    };

    saveProjects(projects);

    res.json({
      message: "Project updated successfully",
      project: projects[projectIndex],
    });
  } catch (error) {
    console.error("Update project error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete project
router.delete("/:id", authenticateToken, (req, res) => {
  try {
    const projects = getProjects();
    const projectIndex = projects.findIndex((p) => p.id === req.params.id);

    if (projectIndex === -1) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = projects[projectIndex];

    // Check permissions
    if (req.user.role !== "admin" && project.createdBy !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    projects.splice(projectIndex, 1);
    saveProjects(projects);

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
