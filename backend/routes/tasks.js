
const { spawn } = require('child_process');
const path = require('path');
const express = require('express');
const pool = require('../db');

const router = express.Router();

const allowedStatuses = ['new', 'in_progress', 'done'];

router.get('/export/csv', (req, res) => {
    const scriptPath = path.join(
        __dirname,
        '../../python/export_tasks.py'
    );

    const pythonCommand = process.env.PYTHON_PATH ||
        (process.platform === 'win32' ? 'python' : 'python3');

    const pythonProcess = spawn(pythonCommand, [scriptPath]);

    let output = '';
    let errorOutput = '';

    pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        errorOutput += data.toString();
    });

    pythonProcess.on('error', (error) => {
        console.error('Python launch error:', error.message);

        if (!res.headersSent) {
            res.status(500).json({
                message: 'Failed to start Python export'
            });
        }
    });

    pythonProcess.on('close', (code) => {
        if (res.headersSent) {
            return;
        }

        if (code !== 0) {
            console.error('Python export error:', errorOutput);

            return res.status(500).json({
                message: 'CSV export failed'
            });
        }

        const filePathLine = output
            .split(/\r?\n/)
            .find((line) => line.startsWith('CSV_FILE:'));

        if (!filePathLine) {
            return res.status(500).json({
                message: 'CSV file path not found'
            });
        }

        const csvFilePath = filePathLine
            .substring('CSV_FILE:'.length)
            .trim();

        res.download(
            csvFilePath,
            path.basename(csvFilePath),
            (error) => {
                if (error) {
                    console.error('CSV download error:', error.message);

                    if (res.headersSent) {
                        return res.destroy(error);
                    }

                    res.status(500).json({
                        message: 'Failed to download CSV'
                    });
                }
            }
        );
    });
});

router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM tasks ORDER BY created_at DESC'
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Failed to get tasks' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Task title is required'
            });
        }

        const result = await pool.query(
            'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
            [title.trim(), description || '']
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Failed to create task' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const taskId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(taskId) || taskId <= 0) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid task status'
            });
        }

        const result = await pool.query(
            'UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',
            [status, taskId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Failed to update task' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const taskId = Number(req.params.id);

        if (!Number.isInteger(taskId) || taskId <= 0) {
            return res.status(400).json({ message: 'Invalid task ID' });
        }

        const result = await pool.query(
            'DELETE FROM tasks WHERE id = $1 RETURNING *',
            [taskId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: 'Failed to delete task' });
    }
});

module.exports = router;
