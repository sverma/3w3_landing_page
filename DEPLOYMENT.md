# Deployment Guide

## Prerequisites
- Git repository (GitHub/GitLab/Bitbucket)
- Node.js 18+ installed locally

## Option 1: Railway (Recommended)

### Setup
1. Sign up at [railway.app](https://railway.app)
2. Install Railway CLI:
   ```bash
   npm i -g @railway/cli
   ```
3. Login and link project:
   ```bash
   railway login
   railway link
   ```
4. Deploy:
   ```bash
   railway up
   ```

### Environment Variables
```bash
railway variables set PORT=3000
```

### Persistent Storage
Railway provides ephemeral storage. For persistence:
- Use Railway Volumes (in project settings)
- Or migrate to PostgreSQL/MongoDB for email storage

## Option 2: Heroku

### Setup
1. Install Heroku CLI:
   ```bash
   brew tap heroku/brew && brew install heroku
   ```
2. Login and create app:
   ```bash
   heroku login
   heroku create your-app-name
   ```
3. Deploy:
   ```bash
   git push heroku main
   ```

### View logs
```bash
heroku logs --tail
```

**Note:** Heroku's filesystem is ephemeral - emails.txt will reset on dyno restart.

## Option 3: DigitalOcean App Platform

### Setup
1. Go to [DigitalOcean Apps](https://cloud.digitalocean.com/apps)
2. Click "Create App" → Connect your Git repository
3. Configure:
   - **Build Command:** `npm install`
   - **Run Command:** `npm start`
   - **Port:** 3000
4. Add persistent volume at `/usr/src/app/data`

## Option 4: VPS with PM2 (Production)

### Initial Setup
```bash
# On your server
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

# Clone and setup
git clone <your-repo-url> email-collector
cd email-collector
npm install --production
```

### Start with PM2
```bash
pm2 start server.js --name email-collector
pm2 save
pm2 startup
```

### Nginx Reverse Proxy
```nginx
# /etc/nginx/sites-available/email-collector
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/email-collector /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL with Certbot
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Option 5: Docker

### Build and run locally
```bash
docker build -t email-collector .
docker run -p 3000:3000 -v $(pwd)/data:/usr/src/app/data email-collector
```

### Using Docker Compose
```bash
docker-compose up -d
```

### Deploy to Cloud
- AWS ECS/Fargate
- Google Cloud Run
- Azure Container Instances

## CI/CD with GitHub Actions

### Setup
1. Add secrets to GitHub repository:
   - Go to Settings → Secrets and variables → Actions
   - Add `RAILWAY_TOKEN` (or deployment credentials)

2. GitHub Actions will automatically:
   - Run tests on every push/PR
   - Deploy to production on merge to main

### Manual deployment trigger
```bash
git push origin main
```

## Monitoring

### Check application status
```bash
# Railway
railway logs

# Heroku
heroku logs --tail

# PM2
pm2 logs email-collector
pm2 monit
```

### Health check endpoint
Add to server.js:
```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
```

## Backup Strategy

### Manual backup
```bash
# Download emails from server
scp user@server:/path/to/emails.txt ./backup/emails-$(date +%Y%m%d).txt
```

### Automated backup (cron on server)
```bash
# Add to crontab: crontab -e
0 2 * * * cp /path/to/emails.txt /backups/emails-$(date +\%Y\%m\%d).txt
```

## Production Considerations

### Migrate to Database
For better reliability, consider migrating from `emails.txt` to:
- **PostgreSQL** (recommended for Railway/Heroku)
- **MongoDB** (simple document storage)
- **Supabase** (PostgreSQL with free tier)

### Add Rate Limiting
```bash
npm install express-rate-limit
```

### Environment Variables
Create `.env` file:
```
PORT=3000
NODE_ENV=production
DATA_FILE=./emails.txt
```

Install dotenv:
```bash
npm install dotenv
```

## Troubleshooting

### Port issues
Ensure server.js uses `process.env.PORT`:
```javascript
const PORT = process.env.PORT || 3000;
```

### File permissions
```bash
chmod 644 emails.txt
```

### Logs not showing
Check platform-specific logging requirements

## Next Steps

1. **Choose deployment platform** based on needs
2. **Set up Git repository** if not already done
3. **Add secrets** to CI/CD platform
4. **Push to main branch** to trigger deployment
5. **Configure custom domain** (optional)
6. **Set up monitoring** and alerts
