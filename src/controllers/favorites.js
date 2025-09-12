import client from '../../database/db.js';

const FavoritesController = {
    getAllFavorites: async (req, res) => {
        try {
            const { postId } = req.body;

            if (!postId) {
                return res.status(400).send({ message: "postId not provided" });
            }

            const result = await client.query(`SELECT postid, COUNT(*) AS "totalFavorites", array_agg("userid") AS "userIds" FROM favorites WHERE postid = $1 GROUP BY postid;`, [postId]);
            const favorites = result.rows[0];

            if (favorites.length === 0) {
                return res.status(200).send({ message: "there is no favorites",favorites:[] });
            }

            return res.status(200).send({
                message: "favorites fetched successful",
                favorites: favorites
            });

        } catch (error) {
            console.error("favorites fetched error:", error);
            return res.status(500).send({ message: "favorites fetched failed" });
        }
    },
};

export default FavoritesController;