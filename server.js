// server.js
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const db = require("./db"); // your MySQL connection

const app = express();
app.use(cors());
app.use(express.json());

// ------------------- CRUD ROUTES -------------------

// CREATE
app.post("/users", (req, res) => {
  console.log(req.body);

  const { first_name, last_name, phone, email, dob, address } = req.body;
  const sql =
    "INSERT INTO users (first_name, last_name, phone, email, dob, address) VALUES (?, ?, ?, ?, ?, ?)";
  const values = [first_name, last_name, phone, email, dob, address];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).send("Database error");
    }
    res.status(201).send("User added successfully");
  });
});

// READ
app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// UPDATE
app.put("/users/:id", (req, res) => {
  const { first_name, last_name, phone, email } = req.body;
  const sql =
    "UPDATE users SET first_name=?, last_name=?, phone=?, email=? WHERE id=?";

  db.query(sql, [first_name, last_name, phone, email, req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "User updated" });
  });
});

// DELETE
app.delete("/users/:id", (req, res) => {
  db.query("DELETE FROM users WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "User deleted" });
  });
});

// ------------------- GITHUB OAUTH ROUTE -------------------
app.get("/api/auth/callback", async (req, res) => {
  const code = req.query.code;

  if (!code) return res.status(400).send("No code provided");

  try {
    // Exchange code for access token
    const tokenRes = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: "Ov23liVUqCm7JakOgwlR",
        client_secret: "fdfadcdbf7623d2a32b680483ee9e4800ae33c3b", // better: use process.env.GITHUB_CLIENT_SECRET
        code,
      },
      { headers: { Accept: "application/json" } }
    );

    const accessToken = tokenRes.data.access_token;

    // Get user emails
    const emailsRes = await axios.get("https://api.github.com/user/emails", {
      headers: { Authorization: `token ${accessToken}` },
    });

    const verifiedEmail = emailsRes.data.find((email) => email.verified);

    if (!verifiedEmail)
      return res.status(400).send("No verified email found");

    // You can create a session or JWT here if needed
    res.send(`Logged in with GitHub email: ${verifiedEmail.email}`);
  } catch (err) {
    console.error(err);
    res.status(500).send("GitHub login failed");
  }
});

// ------------------- START SERVER -------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
