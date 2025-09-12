import client from '../../database/db.js';

const PostsController = {
    getAllPosts: async (req, res) => {
        const { userId } = req.body;
        try {
            const result = await client.query(
                `
      SELECT 
        posts.*,
        users.name AS "userName",
        users.image_url AS "userImageUrl",
        (SELECT COUNT(*) FROM comments WHERE comments.postId = posts.id) AS "totalComments",
        (SELECT COUNT(*) FROM favorites WHERE favorites.postId = posts.id) AS "totalFavorites",
        EXISTS (
          SELECT 1 FROM favorites 
          WHERE favorites.postid = posts.id 
          AND favorites.userid = $1
        ) AS "isFavorite"
      FROM posts
      JOIN users ON posts.userId = users.id
      ORDER BY posts.created_at DESC
      `,
                [userId]
            );

            return res.status(200).send({
                message: "All posts retrieved",
                posts: result.rows,
            });
        } catch (error) {
            console.error("Error fetching posts:", error);
            return res.status(500).send({ message: "Database error" });
        }
    },

    getAllPostsByUserId: async (req, res) => {
        const { userId } = req.body;
        try {
            const result = await client.query(
                `
      SELECT 
        posts.*,
        users.name AS "userName",
        users.image_url AS "userImageUrl",
        (SELECT COUNT(*) FROM comments WHERE comments.postid = posts.id) AS "totalComments",
        (SELECT COUNT(*) FROM favorites WHERE favorites.postid = posts.id) AS "totalFavorites",
                EXISTS (
          SELECT 1 FROM favorites 
          WHERE favorites.postid = posts.id 
          AND favorites.userid = $2
        ) AS "isFavorite"
      FROM posts
      JOIN users ON posts.userid = users.id
      WHERE posts.userid = $1
      ORDER BY posts.created_at DESC
      `,
                [userId, userId]
            );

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
            const { text, userId } = req.body;
            let imageUrl = req.body.imageUrl;

            if (!text || !userId) {
                return res.status(400).send({ message: "Missing fields" });
            }
            imageUrl = imageUrl || "";
            const result = await client.query(
                `INSERT INTO Posts (imageUrl,userId,text)
         VALUES ($1, $2, $3)
         RETURNING *;`,
                [imageUrl, userId, text]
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
        const { id, userId } = req.body;
        try {
            const result = await client.query(
                `
            SELECT 
                posts.id,
                posts.text,
                posts."created_at",
                posts.imageurl,
                posts.userId,
                users.name AS "userName",
                users.image_url AS "userImageUrl",
                COALESCE(fav_count.totalFavorites, 0) AS "totalFavorites",
                COALESCE(comm_count.totalComments, 0) AS "totalComments",
                EXISTS (
          SELECT 1 FROM favorites 
          WHERE favorites.postId = posts.id 
          AND favorites.userId = $2
        ) AS "isFavorite"
            FROM posts
            JOIN users ON posts.userId = users.id
            LEFT JOIN (
                SELECT postId, COUNT(*)::int AS totalFavorites
                FROM favorites
                GROUP BY postId
            ) fav_count ON fav_count.postId = posts.id
            LEFT JOIN (
                SELECT postId, COUNT(*)::int AS totalComments
                FROM comments
                GROUP BY postId
            ) comm_count ON comm_count.postId = posts.id
            WHERE posts.id = $1
            `,
                [id, userId]
            );

            const post = result.rows[0];

            return res.status(200).send({
                message: "post retrieved",
                post: post,
            });
        } catch (error) {
            console.error("Error fetching post:", error);
            return res.status(500).send({ message: "Database error" });
        }
    },
};

export default PostsController;