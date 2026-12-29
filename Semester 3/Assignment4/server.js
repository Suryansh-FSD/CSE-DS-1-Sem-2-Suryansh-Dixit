const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Custom logging middleware (runs on every incoming request)
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
});

// Helper function to read and send an HTML file using fs
function serveHtml(res, filename, statusCode = 200) {
    const filePath = path.join(__dirname, 'views', filename);

    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            console.error(`Error reading ${filename}:`, err);
            return res.status(500).send('Internal Server Error');
        }

        res.status(statusCode).type('html').send(data);
    });
}

// Routes
app.get('/', (req, res) => {
    serveHtml(res, 'index.html');
});

app.get('/about', (req, res) => {
    serveHtml(res, 'about.html');
});

app.get('/contact', (req, res) => {
    serveHtml(res, 'contact.html');
});

// Catch-all 404 middleware
app.use((req, res) => {
    res.status(404).send('<h1>404 - Page Not Found</h1>');
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});