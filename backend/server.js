import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mysql from "mysql2/promise";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const AIML_URL = process.env.AIML_URL || "http://localhost:5000/predict";
const MYSQL_HOST = process.env.MYSQL_HOST || "localhost";
const MYSQL_PORT = Number(process.env.MYSQL_PORT || 3306);
const MYSQL_USER = process.env.MYSQL_USER || "root";
const MYSQL_PASSWORD = process.env.MYSQL_PASSWORD || "";
const MYSQL_DATABASE = process.env.MYSQL_DATABASE || "simple-app";

const pool = mysql.createPool({
  host: MYSQL_HOST,
  port: MYSQL_PORT,
  user: MYSQL_USER,
  password: MYSQL_PASSWORD,
  database: MYSQL_DATABASE,
  connectionLimit: 10
});

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS data (
      id INT AUTO_INCREMENT PRIMARY KEY,
      created_at DATETIME NOT NULL,
      entered_value DOUBLE NOT NULL,
      predicted_value DOUBLE NOT NULL
    )
  `);
}

app.post("/api/predict", async (req, res) => {
  const { level } = req.body;

  if (level === undefined || level === null || level === "") {
    return res.status(400).json({ error: "level is required" });
  }

  const numericLevel = Number(level);
  if (Number.isNaN(numericLevel)) {
    return res.status(400).json({ error: "level must be a number" });
  }

  try {
    const response = await fetch(AIML_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ level: numericLevel })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error || "AIML backend error"
      });
    }

    const numericPrediction = Number(data.prediction);
    if (Number.isNaN(numericPrediction)) {
      return res.status(500).json({ error: "Invalid prediction from AIML backend" });
    }

    await pool.execute(
      "INSERT INTO data (created_at, entered_value, predicted_value) VALUES (NOW(), ?, ?)",
      [numericLevel, numericPrediction]
    );

    return res.json({ prediction: numericPrediction, saved: true });
  } catch (error) {
    return res.status(500).json({
      error: "Prediction or database save failed",
      details: error.message
    });
  }
});

async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
      console.log(`MySQL table ready in database: ${MYSQL_DATABASE}`);
    });
  } catch (error) {
    console.error("Failed to initialize backend:", error.message);
    process.exit(1);
  }
}

startServer();
