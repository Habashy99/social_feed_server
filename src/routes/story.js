import express from 'express';
import StoriesController from '../controllers/story.js';
import authMiddleware from '../helpers/authMiddleware.js';

const router = express.Router();

router.get("/", authMiddleware,StoriesController.getAllStories);
router.post("/addStory", authMiddleware,StoriesController.addStory);

export default router;