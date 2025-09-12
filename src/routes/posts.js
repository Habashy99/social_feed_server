import express from 'express';
import PostsController from '../controllers/posts.js';
import authMiddleware from '../helpers/authMiddleware.js';

const router = express.Router();

router.post("/", authMiddleware,PostsController.getAllPosts);
router.post("/getPostById", authMiddleware,PostsController.getPostById);
router.post("/getAllPostsByUserId",authMiddleware, PostsController.getAllPostsByUserId);
router.post("/add", authMiddleware,PostsController.addPost);

export default router;