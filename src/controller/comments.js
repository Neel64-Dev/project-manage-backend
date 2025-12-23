import fs from "fs";
import path from "path";

const DATA_DIR = "../data";
const COMMENTS_FILE = path.join(DATA_DIR, "comments.json");

if (!fs.existsSync(COMMENTS_FILE)) {
  fs.writeFileSync(COMMENTS_FILE, JSON.stringify([]));
}

export const getComments = () => {
  try {
    const data = fs.readFileSync(COMMENTS_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

export const saveComments = (comments) => {
  fs.writeFileSync(COMMENTS_FILE, JSON.stringify(comments, null, 2));
};

export const getCommentsByTask = (taskId) => {
  const comments = getComments();
  return comments.filter((comment) => comment.taskId === taskId);
};
