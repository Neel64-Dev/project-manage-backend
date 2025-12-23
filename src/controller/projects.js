import fs from "fs";
import path from "path";

const DATA_DIR = "../data";
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");

if (!fs.existsSync(PROJECTS_FILE)) {
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify([]));
}

export const getProjects = () => {
  try {
    const data = fs.readFileSync(PROJECTS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

export const saveProjects = (projects) => {
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2));
};

export const findProjectById = (id) => {
  const projects = getProjects();
  return projects.find((project) => project.id === id);
};
