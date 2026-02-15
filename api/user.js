import mysql from "mysql2/promise";

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      // Connect to your remote MySQL database
      const connection = await mysql.createConnection({
        host: "localhost",
        user: "root",
        password:"Dana@630",
        database: "testdb"
      });

      // Query your users table
      const [rows] = await connection.execute("SELECT * FROM users");

      // Send the results as JSON
      res.status(200).json(rows);

      await connection.end();
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
