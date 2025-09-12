import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
dotenv.config();

function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const accessToken = authHeader && authHeader.split(" ")[1];

  console.log("authHeader:", authHeader);
  console.log("accessToken:", accessToken);

  if (!accessToken) {
    console.log("No accessToken");
    return res.status(401).send({ message: "No accessToken provided" });
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
    console.log("decoded:", decoded);
    req.userId = decoded.userId;
    return next();
  } catch (err) {
    console.log("JWT verify error:", err);
    return res.status(401).send({ message: "Invalid or expired accessToken" });
  }
}

export default authMiddleware;