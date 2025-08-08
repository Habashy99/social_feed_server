import client from '../../database/db.js';

const PostsController = {
    getAllPosts: async (req, res) => {
        try {
            const result = await client.query('SELECT * FROM posts');
            return res.status(200).send({
                message: "All posts retrieved",
                posts: result.rows,
            });
        } catch (error) {
            console.error("Error fetching posts:", error);
            return res.status(500).send({ message: "Database error" });
        }
    },

    addPost: async (req, res) => {
        try {
            const { title, imageUrl, userId } = req.body;

            if (!title || !imageUrl || !userId) {
                return res.status(400).send({ message: "Missing fields" });
            }

            const result = await client.query(
                `INSERT INTO Posts (title,imageUrl,userId)
         VALUES ($1, $2, $3)
         RETURNING *;`,
                [title, imageUrl, userId]
            );

            return res.status(200).send({
                message: "Post added successfully",
                post: result.rows[0],
            });
        } catch (error) {
            console.error("Error adding Post:", error);
            return res.status(500).send({ message: "Insert error" });
        }
    },

    getPostById: async (req, res) => {
        const { id } = req.body;
        try {
            const result = await client.query(`SELECT * FROM posts WHERE id = $1`, [id.trim().toLowerCase()]);
            return res.status(200).send({
                message: "post retrieved",
                post: result.rows[0],
            });
        } catch (error) {
            console.error("Error fetching post:", error);
            return res.status(500).send({ message: "Database error" });
        }
    },
};

export default PostsController;