import fs from "fs";
import path from "path";

const DATA_DIR = "../data";
const TASKS_FILE = path.join(DATA_DIR, "tasks.json");

if (!fs.existsSync(TASKS_FILE)) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify([]));
}

export const getTasks = () => {
  try {
    const data = fs.readFileSync(TASKS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

export const saveTasks = (tasks) => {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
};

export const getTasksByProject = (projectId) => {
  const tasks = getTasks();
  return tasks.filter((task) => task.projectId === projectId);
};
