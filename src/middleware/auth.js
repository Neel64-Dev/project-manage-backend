import jwt from "jsonwebtoken";
import { getUsers } from "../controller/users.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Invalid token" });
    }

    const users = getUsers();
    const fullUser = users.find((u) => u.id === user.id);

    if (!fullUser) {
      return res.status(404).json({ error: "User not found" });
    }

    req.user = fullUser;
    next();
  });
};

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};
