import * as express from 'express';
import UserController from "../controllers/users.js";
const router = express.Router();

router.post("/signup", UserController.signup);
router.post("/login", UserController.login);
router.post("/getUserById", UserController.getUserById);
export default router;