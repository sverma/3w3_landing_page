# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

A lightweight Node.js/Express application for collecting email addresses through a web form. The system validates emails, prevents duplicates, and persists data to a text file with timestamps.

## Development Commands

### Running the Application
```bash
npm start           # Production mode
npm run dev         # Development with auto-reload (nodemon)
```

### Installation
```bash
npm install         # Install dependencies
```

### Testing & Viewing
```bash
# Open application
open http://localhost:3000

# View collected emails via API
curl http://localhost:3000/emails

# View emails file directly
cat emails.txt
```

## Architecture

### Core Components

**server.js** - Express backend with three main responsibilities:
- `/` GET: Serves the HTML form
- `/submit` POST: Validates, deduplicates, and persists emails to `emails.txt`
- `/emails` GET: Returns all collected emails with count

**index.html** - Self-contained frontend with embedded CSS and JavaScript:
- Form submission via fetch API
- Client-side feedback using message div
- Responsive gradient design

**emails.txt** - Data persistence file (auto-created):
- Format: `email@example.com | 2024-10-25T12:00:00.000Z`
- One email per line with ISO timestamp
- Used for both storage and duplicate detection

### Data Flow

1. User submits email → Client-side fetch POST to `/submit`
2. Server validates email format using regex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
3. Server reads `emails.txt` to check for duplicates
4. Email appended with timestamp if valid and unique
5. Server responds with success/error JSON
6. Client displays message and clears form on success

## Key Implementation Details

### Email Validation
- Regex pattern in `isValidEmail()` function (line 75-77 in server.js)
- Validates basic format only (no DNS/MX record checks)

### Duplicate Detection
- Case-sensitive comparison of email addresses
- Entire file read on each submission (suitable for small-scale usage)
- No database required - flat file storage

### Error Handling
- File not found errors (ENOENT) handled gracefully on first run
- Returns appropriate HTTP status codes (400 for validation, 500 for server errors)
- Console logging for server-side debugging

### Configuration
- Server port: `const PORT = 3000` (line 6 in server.js)
- File path: Uses `__dirname` for relative file location
- Static file serving from project root

## Limitations & Considerations

- **Not production-ready**: No authentication, rate limiting, or email verification
- **Scale constraints**: Reads entire file on each submission (inefficient for large datasets)
- **Data durability**: Single text file - no backups or transaction safety
- **Case sensitivity**: `Test@email.com` and `test@email.com` treated as different
- **Concurrency**: No file locking - race conditions possible with simultaneous submissions
