require('dotenv').config();
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const db = new sqlite3.Database('./grievances.db');

db.run(`CREATE TABLE IF NOT EXISTS grievances (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT,
  category TEXT,
  urgency_score INTEGER,
  reasoning TEXT,
  lat REAL,
  lng REAL,
  status TEXT DEFAULT 'open',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

async function scoreGrievance(text) {
  const prompt = `Classify this citizen grievance.
Text: "${text}"

Return ONLY valid JSON, no other text, in this exact format:
{"category": "water|roads|electricity|health|sanitation|other", "urgency_score": <0-100>, "reasoning": "<one sentence>"}`;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 200,
    messages: [{ role: 'user', content: prompt }]
  });

  const raw = response.content[0].text.trim();
  return JSON.parse(raw.replace(/```json|```/g, '').trim());
}

app.post('/api/grievances', async (req, res) => {
  const { text, lat, lng } = req.body;
  try {
    const { category, urgency_score, reasoning } = await scoreGrievance(text);
    db.run(
      `INSERT INTO grievances (text, lat, lng, category, urgency_score, reasoning) VALUES (?, ?, ?, ?, ?, ?)`,
      [text, lat, lng, category, urgency_score, reasoning],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, category, urgency_score, reasoning });
      }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/grievances', (req, res) => {
  db.all(`SELECT * FROM grievances ORDER BY urgency_score DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(5000, () => console.log('Backend running on http://localhost:5000'));