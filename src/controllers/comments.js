import client from '../../database/db.js';

const CommentsController = {
    getAllCommentsByPostId: async (req, res) => {
        try {
            const { postId } = req.body
            const result = await client.query(
                'SELECT * FROM comments WHERE postId = $1',
                [postId]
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
    }
};

export default CommentsController;