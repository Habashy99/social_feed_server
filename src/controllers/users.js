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
        return res.status(401).send({ message: "User not found" });
      }

      if (user.password !== password) {
        return res.status(401).send({ message: "Invalid password" });
      }

      const accessToken = jwt.sign({
        userId: user.id,
      }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
      delete user.password;

      const refreshToken = jwt.sign({
        userId: user.id,
      }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
      console.log("refreshToken:", refreshToken);
      return res.status(200).send({
        message: "Login successful",
        user: { ...user, accessToken, refreshToken }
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
      const accessToken = jwt.sign({
        userId: newUser.id,
      }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' });

      const refreshToken = jwt.sign({
        userId: newUser.id,
      }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });

      return res.status(200).send({
        message: "Signup successful",
        user: { ...newUser, accessToken, refreshToken }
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
  getAllUsers: async (req, res) => {
    try {
      const result = await client.query(`SELECT * FROM users`,);
      const users = result.rows;

      if (!users) {
        return res.status(400).send({ message: "Users not found" });
      }
      return res.status(200).send({
        message: "get users successful",
        users: users,
      });

    } catch (error) {
      console.error("get user error:", error);
      return res.status(500).send({ message: "get users failed" });
    }
  },
  editUser: async (req, res) => {
    try {
      const { id, name, imageUrl } = req.body;

      const getStoredUser = await client.query(
        `SELECT * FROM users WHERE id = $1`,
        [id]
      );
      const storedUser = getStoredUser.rows[0];

      if (!storedUser) {
        return res.status(400).send({ message: "User not found" });
      }

      // keep old values if not provided
      const updatedName = name ?? storedUser.name;
      const updatedImageUrl = imageUrl ?? storedUser.image_url;

      const setUpdatedUser = await client.query(
        `UPDATE users 
       SET name = $1, image_url = $2 
       WHERE id = $3 
       RETURNING *;`,
        [updatedName, updatedImageUrl, id]
      );

      const updatedUser = setUpdatedUser.rows[0];

      return res.status(200).send({
        message: "Updated user data successfully",
        updatedUser,
      });
    } catch (error) {
      console.error("Update user data error:", error);
      return res.status(500).send({ message: "Update user data failed" });
    }
  },

  refreshAccessToken: async (req, res) => {
    const { refreshToken, userId } = req.body;
    if (!refreshToken) {
      return res.status(400).send({ message: "refreshToken not provided" });
    }
    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
      const newAccessToken = jwt.sign({
        userId: userId,
      }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
      return res.status(200).send({
        message: "refresh token successful",
        newAccessToken: newAccessToken
      });
    } catch (error) {
      return res.status(403).send({ message: "Invalid or expired refresh token" });
    }
  },

};

export default UserController;