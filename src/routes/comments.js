import express from "express";
import CommentsController from '../controllers/comments.js';
import authMiddleware from '../helpers/authMiddleware.js';
const router = express.Router();

router.post("/", authMiddleware, CommentsController.getAllComments);
router.post("/add", authMiddleware, CommentsController.addComment);
router.post("/getAllCommentsByUserId", authMiddleware, CommentsController.getAllCommentsByUserId);
router.post("/getAllCommentsByPostId", authMiddleware, CommentsController.getAllCommentsByPostId);
router.post("/getCommentById", authMiddleware, CommentsController.getCommentById);
export default router;
