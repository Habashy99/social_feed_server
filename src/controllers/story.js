import client from '../../database/db.js';

const StoriesController = {
    getAllStories: async (req, res) => {
        try {
            const result = await client.query('SELECT * FROM stories');
            const stories = result.rows;
            return res.status(200).send({
                message: "All stories retrieved",
                stories: stories,
            });
        } catch (error) {
            console.error("Error fetching stories:", error);
            return res.status(500).send({ message: "Database error" });
        }
    },

    addStory: async (req, res) => {
        try {
            const { userId,imageUrl } = req.body;
            if (!imageUrl || !userId) {
                return res.status(400).send({ message: "Missing fields" });
            }
            const result = await client.query(
                `INSERT INTO stories (imageUrl,userId)
         VALUES ($1, $2)
         RETURNING *;`,
                [imageUrl, userId]
            );

            return res.status(200).send({
                message: "story added successfully",
                story: result.rows[0],
            });
        } catch (error) {
            console.error("Error adding story:", error);
            return res.status(500).send({ message: "Insert error" });
        }
    },

};

export default StoriesController;