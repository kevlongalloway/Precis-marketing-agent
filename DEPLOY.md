# Précis Agent - Deploy to Render (5 Minutes)

## Step 1: Get Your Anthropic API Key
1. Go to https://console.anthropic.com/account/keys
2. Create a new API key
3. Copy it (you'll need it in a moment)

## Step 2: Push to GitHub
```bash
git add .
git commit -m "Précis Agent - Production Ready"
git push origin main
```

## Step 3: Deploy to Render
1. Go to https://render.com and sign in (create account if needed)
2. Click **New +** → **Web Service**
3. Select **Deploy an existing project from a Git repository**
4. Connect your GitHub account
5. Select the `precis-agent` repository
6. Fill in:
   - **Name**: `precis-agent`
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Starter (for testing) or Standard (for production)

7. Click **Advanced** and add these environment variables:
   ```
   ANTHROPIC_API_KEY = sk-... (paste your API key)
   NODE_ENV = production
   RUN_ON_STARTUP = true  (for first-time testing)
   ```

8. Click **Create Web Service** and wait for deployment (~2 min)

## Step 4: Verify Deployment
Once deployed, you'll get a URL like: `https://precis-agent.onrender.com`

Test the health endpoint:
```bash
curl https://precis-agent.onrender.com/health
```

Should return:
```json
{"status": "healthy", "timestamp": "..."}
```

## Step 5: Check Logs
1. In Render dashboard, select your service
2. Click **Logs** tab
3. You should see:
```
[INFO] Précis Agent starting...
[✓ SUCCESS] Health check server running on port 3001
[✓ SUCCESS] All cron jobs initialized successfully
```

## Step 6: Test a Task (Optional)
Set `RUN_ON_STARTUP=true` in environment and redeploy to trigger tasks immediately.

Then check logs for generated content.

---

## That's It! 🎉

Your Précis Agent is now running 24/7 and will:
- ✅ Generate content daily at 9 AM UTC
- ✅ Create strategy every Monday at 10 AM UTC
- ✅ Check community health every 6 hours
- ✅ Send weekly reports every Monday at 8 AM UTC

## Next Steps

1. **Connect to Précis Backend** (optional):
   - Set `PRECIS_API_BASE` and `PRECIS_API_KEY` environment variables
   - Agent will auto-post generated content

2. **Adjust Schedules**:
   - Update cron times in environment variables (see README.md)

3. **Monitor**:
   - Check logs daily
   - Watch Précis platform for generated content

4. **Customize**:
   - Edit `PRECIS_SYSTEM_PROMPT` in `precis-agent.js` to adjust agent behavior

---

## Need Help?

- **Render Docs**: https://render.com/docs
- **Anthropic Docs**: https://docs.anthropic.com
- **Cron Format**: https://crontab.guru

---

Happy growing! 📚✨
