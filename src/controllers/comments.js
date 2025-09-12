import client from '../../database/db.js';

const CommentsController = {
    addComment: async (req, res) => {
        try {
            const { commentText, userId, postId } = req.body;
            let { commentPhoto } = req.body;

            if (!commentText || !userId || !postId) {
                return res.status(400).send({
                    message: "commentText, userId, postId is missing"
                });
            }
            commentPhoto = commentPhoto || "";

            const result = await client.query(
                `INSERT INTO comments (comment, commentPhoto, userId, postId)
         VALUES ($1, $2, $3, $4)
         RETURNING *;`,
                [commentText, commentPhoto, userId, postId]
            );

            const comment = result.rows[0];

            return res.status(200).send({
                message: "comment added successfully",
                comment: comment
            });

        } catch (error) {
            console.error("Error adding comment:", error);
            return res.status(500).send({
                message: "Failed to add comment"
            });
        }
    },
    getAllComments: async (req, res) => {
        try {
            const result = await client.query(
                'SELECT * FROM comments'
            );
            const comments = result.rows;
            return res.status(200).send({
                message: "All comments retrieved",
                comments: comments
            });

        } catch (error) {
            console.error("Error fetching comments:", error);
            return res.status(500).send({
                message: "Failed to retrieve comments"
            });
        }
    },
    getCommentById: async (req, res) => {
        try {
            const { id } = req.body
            const result = await client.query(
                'SELECT * FROM comments WHERE id = $1',
                [id]
            );
            const comment = result.rows[0];

            return res.status(200).send({
                message: "comment retrieved",
                comment: comment
            });

        } catch (error) {
            console.error("Error fetching comment:", error);
            return res.status(500).send({
                message: "Failed to retrieve comment"
            });
        }
    },
    getAllCommentsByPostId: async (req, res) => {
        try {
            const { postId, userId } = req.body; // ✅ include userId
            const commentsResult = await client.query(
                `
      SELECT 
        comments.id,
        comments.comment,
        comments.commentphoto,
        comments.created_at,
        comments.postId,
        comments.userId,
        users.name AS "userName",
        users.image_url AS "userImageUrl",
        COALESCE(fav_count."totalFavorites", 0) AS "totalFavorites",
        EXISTS (
          SELECT 1 
          FROM favoriteComments 
          WHERE favoriteComments.commentId = comments.id 
          AND favoriteComments.userId = $2
        ) AS "isFavorite"
      FROM comments 
      JOIN users ON comments.userId = users.id
      LEFT JOIN (
        SELECT commentId, COUNT(*)::int AS "totalFavorites"
        FROM favoriteComments
        GROUP BY commentId
      ) fav_count ON fav_count.commentId = comments.id
      WHERE comments.postId = $1
      ORDER BY comments.created_at DESC
      `,
                [postId, userId]
            );

            return res.status(200).send({
                message: "All comments retrieved",
                comments: commentsResult.rows,
            });
        } catch (error) {
            console.error("Error fetching comments:", error);
            return res.status(500).send({
                message: "Failed to retrieve comments",
            });
        }
    },

    getAllCommentsByUserId: async (req, res) => {
        try {
            const { userId } = req.body
            const result = await client.query(
                'SELECT * FROM comments WHERE userId = $1',
                [userId]
            );
            const comments = result.rows;
            return res.status(200).send({
                message: "All comments retrieved",
                comments: comments
            });

        } catch (error) {
            console.error("Error fetching comments:", error);
            return res.status(500).send({
                message: "Failed to retrieve comments"
            });
        }
    },


};

export default CommentsController;