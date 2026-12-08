const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./db');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: 'AI Task Manager API is running!'
    });
});

app.get('/db-check', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');

        res.json({
            message: 'PostgreSQL connection successful!',
            time: result.rows[0].now
        });
    } catch (error) {
        console.error('Database connection error:', error.message);

        res.status(500).json({
            message: 'Database connection failed'
        });
    }
});

app.use('/tasks', tasksRouter);


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
