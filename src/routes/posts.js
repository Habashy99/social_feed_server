import express from 'express';
import PostsController from '../controllers/posts.js';

const router = express.Router();

router.get("/", PostsController.getAllPosts);
router.post("/getPostById", PostsController.getPostById);
router.post("/add", PostsController.addPost);

export default router;