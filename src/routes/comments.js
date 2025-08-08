import * as express from 'express';
import CommentsController from '../controllers/comments.js';
const router = express.Router();

router.post("/", CommentsController.getAllCommentsByPostId);
router.post("/add", CommentsController.addComment);
export default router;
