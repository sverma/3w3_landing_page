const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const EMAILS_FILE = path.join(__dirname, 'emails.txt');

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Serve the HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Handle email submission
app.post('/submit', async (req, res) => {
    const { email } = req.body;

    // Validate email
    if (!email || !isValidEmail(email)) {
        return res.status(400).json({ error: 'Invalid email address' });
    }

    try {
        // Read existing emails to check for duplicates
        let existingEmails = [];
        try {
            const fileContent = await fs.readFile(EMAILS_FILE, 'utf-8');
            existingEmails = fileContent.split('\n').filter(e => e.trim() !== '');
        } catch (error) {
            // File doesn't exist yet, that's ok
            if (error.code !== 'ENOENT') {
                throw error;
            }
        }

        // Check for duplicate
        if (existingEmails.includes(email)) {
            return res.status(400).json({ error: 'This email is already subscribed' });
        }

        // Append email to file with timestamp
        const timestamp = new Date().toISOString();
        const entry = `${email} | ${timestamp}\n`;
        await fs.appendFile(EMAILS_FILE, entry, 'utf-8');

        console.log(`New email added: ${email}`);
        res.json({ message: 'Successfully subscribed! Thank you.' });

    } catch (error) {
        console.error('Error saving email:', error);
        res.status(500).json({ error: 'Failed to save email. Please try again.' });
    }
});

// Get all emails (optional endpoint for viewing collected emails)
app.get('/emails', async (req, res) => {
    try {
        const fileContent = await fs.readFile(EMAILS_FILE, 'utf-8');
        const emails = fileContent.split('\n').filter(e => e.trim() !== '');
        res.json({ count: emails.length, emails });
    } catch (error) {
        if (error.code === 'ENOENT') {
            res.json({ count: 0, emails: [] });
        } else {
            res.status(500).json({ error: 'Failed to read emails' });
        }
    }
});

// Email validation helper
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Emails will be saved to: ${EMAILS_FILE}`);
});
