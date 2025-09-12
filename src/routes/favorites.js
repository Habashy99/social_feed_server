import express from 'express';
import FavoritesController from '../controllers/favorites.js';
import authMiddleware from '../helpers/authMiddleware.js';

const router = express.Router();

router.post("/", authMiddleware,FavoritesController.getAllFavorites);

export default router;