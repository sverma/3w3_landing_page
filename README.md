# Email Collector

A simple, lightweight web application to collect email addresses through a form and store them in a text file on the server.

## Features

- Clean, responsive web form for email collection
- Server-side email validation
- Duplicate email detection
- Emails stored with timestamps in `emails.txt`
- Success/error feedback to users
- Endpoint to view collected emails

## Prerequisites

- Node.js (v14 or higher)
- npm

## Installation

1. Clone or navigate to this repository:
```bash
cd email-collector
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Start the server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Access the application

Open your browser and go to:
```
http://localhost:3000
```

### View collected emails

You can view all collected emails by visiting:
```
http://localhost:3000/emails
```

Or check the `emails.txt` file directly in the project directory.

## File Structure

```
email-collector/
├── index.html      # Frontend form page
├── server.js       # Express server
├── package.json    # Project dependencies
├── emails.txt      # Stored emails (created automatically)
└── README.md       # This file
```

## How it works

1. User enters their email in the form
2. JavaScript sends POST request to `/submit` endpoint
3. Server validates email format
4. Server checks for duplicates
5. Email is appended to `emails.txt` with timestamp
6. User receives success or error feedback

## Configuration

To change the server port, edit `PORT` constant in `server.js`:
```javascript
const PORT = 3000; // Change to your desired port
```

## License

MIT
