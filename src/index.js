import express from "express";
import usersRoutes from "./routes/users.js";
import postRoutes from "./routes/posts.js";
import commentsRoutes from "./routes/comments.js";
import storiesRoutes from "./routes/story.js";
import favoritesRoutes from "./routes/favorites.js";
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(express.json());


// CORS
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, PATCH, DELETE");
    res.setHeader("Access-Control-Allow-Headers", "X-Requested-With,content-type,Authorization");

    if (req.method === "OPTIONS") {
        return res.sendStatus(200);
    }

    next();
});


// Routes
app.use("/users", usersRoutes);
app.use("/posts", postRoutes);
app.use("/comments", commentsRoutes);
app.use("/stories", storiesRoutes);
app.use("/favorites", favoritesRoutes);


// Start server
app.listen(process.env.SERVER_PORT, () => {
    console.log(`Server is running on port ${process.env.SERVER_PORT}`);
});