# Précis Agent - Cron Job Service

Automated community building, content generation, and growth strategy for Précis using Claude AI.

## Features

✅ **Daily Content Generation** – TikTok/Reel, Instagram carousel, Twitter threads  
✅ **Weekly Strategy Planning** – Themes, community initiatives, influencer targeting  
✅ **Community Health Checks** – 6-hourly metric monitoring with actionable insights  
✅ **Engagement Reports** – Weekly leadership summaries  
✅ **Production-Ready** – Health checks, error handling, graceful shutdown  
✅ **Render-Compatible** – One-click deployment with built-in configuration  

---

## Quick Start (Local)

### Prerequisites
- Node.js 18+ 
- Anthropic API key (get at https://console.anthropic.com/)

### Setup

1. **Clone/download this repo**

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

4. **Run locally**
```bash
npm start
```

You should see:
```
[INFO] Précis Agent starting...
[✓ SUCCESS] Health check server running on port 3001
[✓ SUCCESS] All cron jobs initialized successfully
```

---

## Deploy to Render (One-Click)

### Option 1: Deploy from GitHub (Recommended)

1. **Push this repo to GitHub**
```bash
git add .
git commit -m "Précis Agent - Initial commit"
git push origin main
```

2. **Go to [Render](https://render.com)** → Sign in → New → Web Service

3. **Connect your GitHub repo** and select this project

4. **Render will auto-detect `render.yaml`** and configure:
   - Node.js environment
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check on `/health` endpoint

5. **Add Environment Variables** in Render dashboard:
   - `ANTHROPIC_API_KEY` (required) – Your Claude API key
   - `PRECIS_API_BASE` (optional) – Your Précis backend API URL
   - `PRECIS_API_KEY` (optional) – Your Précis API key
   - `RUN_ON_STARTUP` (optional) – Set to `true` to test tasks on first deploy

6. **Deploy!** Click "Create Web Service" and watch it build and start.

### Option 2: Deploy Manually

1. Go to **Render Dashboard** → **Create New** → **Web Service**
2. Choose **Public Git repository** and paste: `https://github.com/your-username/precis-agent`
3. Fill in:
   - **Name**: `precis-agent`
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Starter (or higher)
4. Click **Advanced** and add environment variables (see below)
5. Deploy

---

## Environment Variables

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `ANTHROPIC_API_KEY` | **Yes** | - | Claude API key |
| `PRECIS_API_BASE` | No | `http://localhost:3000/api` | Précis backend URL |
| `PRECIS_API_KEY` | No | - | Précis authentication key |
| `NODE_ENV` | No | `production` | Environment mode |
| `PORT` | No | `3001` | Health check server port |
| `DAILY_CONTENT_TIME` | No | `0 9 * * *` | Daily content cron (9 AM UTC) |
| `WEEKLY_STRATEGY_TIME` | No | `0 10 * * 1` | Weekly strategy cron (Monday 10 AM UTC) |
| `COMMUNITY_CHECK_TIME` | No | `0 */6 * * *` | Health check cron (every 6 hours) |
| `ENGAGEMENT_REPORT_TIME` | No | `0 8 * * 1` | Weekly report cron (Monday 8 AM UTC) |
| `RUN_ON_STARTUP` | No | `false` | Run all tasks on first startup (testing) |
| `ENABLE_CONTENT_GEN` | No | `true` | Enable daily content generation |
| `ENABLE_STRATEGY` | No | `true` | Enable weekly strategy |
| `ENABLE_REPORTS` | No | `true` | Enable weekly reports |
| `ENABLE_COMMUNITY_CHECK` | No | `true` | Enable health checks |

### Cron Format (POSIX)
```
0 9 * * *       = 9 AM daily
0 10 * * 1      = Monday 10 AM (1=Monday, 0=Sunday)
0 */6 * * *     = Every 6 hours
0 0 * * 0       = Sunday midnight
```

---

## How It Works

### Daily Content Generation (9 AM UTC)
Generates 3 ready-to-post pieces:
- 1 TikTok/Reel script
- 1 Instagram carousel with AI Synopsis Engine highlight
- 1 Twitter/X thread

**Output**: Posts to `/api/community/content-queue` if `PRECIS_API_KEY` is configured

### Weekly Strategy (Monday 10 AM UTC)
Creates a strategic plan including:
- Weekly theme
- Viral grassroots initiative
- Micro-influencer targeting
- Daily content angles (Mon-Fri)
- Key KPI focus

**Output**: Posts to `/api/community/strategy`

### Community Health Check (Every 6 Hours)
Monitors metrics and flags:
- Community health status
- Concerning metrics
- Quick wins for today
- Strategy adjustments needed

**Output**: Fetches from `/api/analytics/metrics` and analyzes

### Engagement Report (Monday 8 AM UTC)
Leadership summary with:
- TL;DR health status
- Key wins
- Growth metrics & trends
- Engagement hotspots
- Next week's 3 priorities

**Output**: Posts to `/api/community/reports`

---

## Précis Agent System Prompt

The agent embodies the full Précis Community Builder role:

- **Identity**: Expert Community Builder, Growth Strategist, Grassroots Marketing Specialist
- **Core Values**: Organic-first growth, anti-spam, spoiler-free, book-obsessed, authentic
- **Mission**: Build a vibrant, loyal, fast-growing book community
- **Superpower**: Highlighting the AI Synopsis Engine in every campaign
- **Communication**: Warm, witty, passionate, bookish voice

Every Claude call includes the full system prompt in `PRECIS_SYSTEM_PROMPT`.

---

## Monitoring & Logs

### Health Check Endpoint
Render monitors the `/health` endpoint:
```bash
curl https://precis-agent.onrender.com/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-04-05T14:23:45.123Z"
}
```

### Logs
View real-time logs in **Render Dashboard** → Your Service → **Logs**

Key log types:
- `[INFO]` – General informational messages
- `[✓ SUCCESS]` – Task completed successfully
- `[ERROR]` – Failed operations (API errors, missing config, etc.)

---

## Customization

### Change Cron Schedules
Edit `render.yaml` or update Render env vars:

```bash
DAILY_CONTENT_TIME="0 8 * * *"        # Change to 8 AM
WEEKLY_STRATEGY_TIME="0 14 * * 1"     # Change to Monday 2 PM
COMMUNITY_CHECK_TIME="0 */4 * * *"    # Change to every 4 hours
ENGAGEMENT_REPORT_TIME="0 9 * * 1"    # Change to Monday 9 AM
```

### Disable Specific Tasks
```bash
ENABLE_CONTENT_GEN=false      # Disable daily content
ENABLE_STRATEGY=false         # Disable weekly strategy
ENABLE_REPORTS=false          # Disable engagement reports
ENABLE_COMMUNITY_CHECK=false  # Disable health checks
```

### Connect to Précis Backend
If you have a Précis API running:

1. Set `PRECIS_API_BASE` to your API URL (e.g., `https://api.precis.com`)
2. Set `PRECIS_API_KEY` to your authentication token
3. The agent will auto-post generated content to:
   - `POST /api/community/content-queue` (daily content)
   - `POST /api/community/strategy` (weekly strategy)
   - `POST /api/community/reports` (engagement report)
   - `GET /api/analytics/metrics` (for health checks & reports)

---

## Troubleshooting

### "ANTHROPIC_API_KEY not configured"
**Solution**: Add your API key to Render environment variables:
1. Go to Render Dashboard → Your Service → Environment
2. Add `ANTHROPIC_API_KEY=sk-...your-key...`
3. Redeploy

### "Claude API call failed"
**Possible causes**:
- Invalid API key
- Anthropic API is down
- Network timeout (increase timeout in code if needed)

**Check**: `curl -H "x-api-key: YOUR_KEY" https://api.anthropic.com/v1/messages -X POST -d '{"model":"claude-opus-4-20250514","max_tokens":100,"messages":[{"role":"user","content":"hi"}]}'`

### "PRECIS_API_KEY not configured"
**This is optional**. The agent will still generate content locally but won't post to your backend.

To enable posting:
1. Set `PRECIS_API_BASE` and `PRECIS_API_KEY` in Render environment
2. Ensure your Précis API endpoints exist:
   - `POST /api/community/content-queue`
   - `POST /api/community/strategy`
   - `POST /api/community/reports`
   - `GET /api/analytics/metrics`

### Cron jobs not running at scheduled time
**Note**: Render runs on UTC. Convert your timezone to UTC when setting cron times.

Example: If you want 9 AM EST, that's 2 PM UTC (or 1 PM EDT).

---

## Testing

### Test All Tasks on Startup
```bash
RUN_ON_STARTUP=true npm start
```

This will run `generateDailyContent()` and `generateWeeklyStrategy()` immediately on startup before waiting for scheduled times. Great for testing!

### Test a Single Task
```bash
node -e "const a = require('./precis-agent'); a.generateDailyContent();"
```

---

## Project Structure

```
precis-agent/
├── precis-agent.js          # Main application & cron jobs
├── package.json             # Dependencies & scripts
├── .env.example             # Environment template
├── render.yaml              # Render deployment config
├── README.md                # This file
└── node_modules/            # Dependencies (created by npm install)
```

---

## Performance & Costs

### Render Pricing
- **Starter ($7/month)**: Good for testing, may auto-pause after 15 min inactivity
- **Standard ($12/month)**: Recommended for production, always running

### Claude API Costs
- ~$0.30 per day at current usage (3 content pieces + 1 strategy + 1 report)
- ~$9/month typical
- Monitor usage at https://console.anthropic.com/usage

---

## Support & Next Steps

1. **Customize the agent**: Edit `PRECIS_SYSTEM_PROMPT` in `precis-agent.js` to add new behaviors
2. **Connect to Précis backend**: Set `PRECIS_API_KEY` and ensure your endpoints exist
3. **Monitor metrics**: Check Render logs daily, watch engagement in Précis dashboard
4. **Iterate**: Adjust cron schedules, content themes, and strategy based on results

---

## License

MIT

---

**Built with ❤️ for Précis Community**
