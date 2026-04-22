const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const pool = new Pool({
    host:     'localhost',
    port:     5432,
    user:     'postgres',
    password: '1234',
    database: 'game_db'
});

pool.connect()
    .then(() => console.log('Connected to PostgreSQL'))
    .catch(err => console.error('DB ERROR:', err.message));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/leaderboard', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM leaderboard ORDER BY score DESC LIMIT 10'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/leaderboard', async (req, res) => {
    const { player_name, score, level } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO leaderboard (player_name, score, level) VALUES ($1, $2, $3) RETURNING *',
            [player_name, score, level]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});