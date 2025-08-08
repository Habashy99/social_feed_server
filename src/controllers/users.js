import client from '../../database/db.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const UserController = {
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).send({ message: "email or password not provided" });
      }

      const result = await client.query(`SELECT * FROM users WHERE email = $1`, [email.trim().toLowerCase()]);
      const user = result.rows[0];

      if (!user) {
        return res.status(400).send({ message: "User not found" });
      }

      if (user.password !== password) {
        return res.status(400).send({ message: "Invalid password" });
      }

      const token = jwt.sign({
        userId: user.id,
      }, process.env.TOKEN_SECRET, { expiresIn: '1h' });
      delete user.password;

      return res.status(200).send({
        message: "Login successful",
        user: { ...user, token }
      });

    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).send({ message: "Login failed" });
    }
  },

  signup: async (req, res) => {
    try {
      const { name, email, password, image_url } = req.body;

      if (!name || !email || !password || !image_url) {
        return res.status(400).send({ message: "Missing required fields" });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const checkUser = await client.query(`SELECT * FROM users WHERE email = $1`, [normalizedEmail]);
      if (checkUser.rows.length > 0) {
        return res.status(400).send({ message: "Email already in use" });
      }

      const result = await client.query(
        `INSERT INTO users (name, email, password, image_url)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, email, image_url;`,
        [name, normalizedEmail, password, image_url]
      );

      const newUser = result.rows[0];
      const token = jwt.sign({
        userId: newUser.id,
      }, process.env.TOKEN_SECRET, { expiresIn: '1h' });

      return res.status(200).send({
        message: "Signup successful",
        user: { ...newUser, token }
      });

    } catch (error) {
      console.error("Signup error:", error);
      return res.status(500).send({ message: "Signup failed" });
    }
  },
  getUserById: async (req, res) => {
    try {
      const { id } = req.body;
      const result = await client.query(`SELECT * FROM users WHERE id = $1`, [id]);
      const user = result.rows[0];

      if (!user) {
        return res.status(400).send({ message: "User not found" });
      }
      return res.status(200).send({
        message: "get user by id successful",
        user: user,
      });

    } catch (error) {
      console.error("get user by id error:", error);
      return res.status(500).send({ message: "get user by id failed" });
    }
  },
};

export default UserController;