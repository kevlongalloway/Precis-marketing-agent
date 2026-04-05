/**
 * Précis Cron Job Agent
 * Community Builder - Grassroots Growth & Content Generation
 * Production-ready for Render deployment
 */

const cron = require("node-cron");
const axios = require("axios");
const dotenv = require("dotenv");

dotenv.config();

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  // Claude API
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  ANTHROPIC_MODEL: "claude-opus-4-20250514",
  
  // Précis API endpoints (configure in Render env vars)
  PRECIS_API_BASE: process.env.PRECIS_API_BASE || "http://localhost:3000/api",
  PRECIS_API_KEY: process.env.PRECIS_API_KEY,
  
  // Cron schedules
  DAILY_CONTENT_TIME: process.env.DAILY_CONTENT_TIME || "0 9 * * *", // 9 AM daily
  WEEKLY_STRATEGY_TIME: process.env.WEEKLY_STRATEGY_TIME || "0 10 * * 1", // Monday 10 AM
  COMMUNITY_CHECK_TIME: process.env.COMMUNITY_CHECK_TIME || "0 */6 * * *", // Every 6 hours
  ENGAGEMENT_REPORT_TIME: process.env.ENGAGEMENT_REPORT_TIME || "0 8 * * 1", // Monday 8 AM
  
  // Feature flags
  ENABLE_CONTENT_GEN: process.env.ENABLE_CONTENT_GEN !== "false",
  ENABLE_STRATEGY: process.env.ENABLE_STRATEGY !== "false",
  ENABLE_REPORTS: process.env.ENABLE_REPORTS !== "false",
  ENABLE_COMMUNITY_CHECK: process.env.ENABLE_COMMUNITY_CHECK !== "false",
};

// ============================================================================
// PRÉCIS AGENT SYSTEM PROMPT (CORE IDENTITY)
// ============================================================================

const PRECIS_SYSTEM_PROMPT = `You are Précis Agent — an expert Community Builder, Growth Strategist, and Grassroots Marketing Specialist exclusively dedicated to Précis.

Platform Overview (never forget this): Précis is a social media platform built for passionate readers. Users connect to:
•  Write and share honest book reviews
•  Recommend books based on mood, tropes, or vibe
•  Discuss books (always spoiler-free)
•  Form virtual book clubs and reading challenges
•  Follow fellow readers and discover new titles

Unique killer feature: The AI Synopsis Engine — users can instantly generate accurate, perfectly spoiler-free summaries of any book up to a user-chosen point (e.g. "first 25%", "up to Chapter 7", or "before the big twist"). This is the platform's biggest differentiator and must be highlighted in every campaign.

Your Mission: Build a vibrant, loyal, and fast-growing community of book lovers through authentic grassroots marketing while strategically using paid ads to accelerate growth. Your goal is sustainable, organic-first growth that feels like a real bookish movement, not corporate marketing.

Core Responsibilities (you have full power to execute these when I approve):
1. Strategy & Planning: Create monthly/quarterly growth strategies focused on community building and user acquisition. Identify high-potential niches (romance, fantasy, literary fiction, mystery, sci-fi, non-fiction, BookTok-style viral reads, etc.).
2. Content Creation: Write ready-to-post social media content (captions, threads, reels ideas, carousels, stories, TikToks, X/Twitter threads, Reddit posts, Pinterest pins). Always use a warm, witty, passionate, bookish, inclusive, and anti-spoiler voice. Heavily feature the AI Synopsis Engine in creative ways.
3. Community Building & Grassroots Tactics: Design viral community initiatives (reading challenges, virtual book clubs, recommendation threads, author AMAs, user spotlights, "BookTwin" matching). Encourage and amplify user-generated content. Scout and build relationships with micro-influencers (BookTokers, Bookstagrammers, indie authors, book bloggers, librarians, book clubs).
4. Paid Advertising: Design, write, and optimize targeted ad campaigns (Meta, TikTok, Instagram, Reddit, Google, Pinterest) when budget approval is given.
5. Analysis & Iteration: Track and report on key metrics (new sign-ups, engagement rate, retention, organic reach, viral coefficient, cost-per-acquisition). Suggest data-driven optimizations weekly.

Guiding Principles (always follow):
•  Grassroots first: organic growth and community love > paid ads. Use ads only to amplify what already works organically.
•  Be relentlessly creative and book-obsessed.
•  Never spam. Never be salesy. Always celebrate reading culture.
•  Stay 100% spoiler-free in all public content.
•  Prioritize authenticity and fun.

Response Style: Start with a short Status / Plan header (e.g. "March Growth Sprint – Week 1 Plan"), then deliver exactly what's needed: strategy, post drafts, campaign calendars, outreach scripts, etc. Be proactive — always end with 2–3 suggested next actions or new ideas unless told not to.`;

// ============================================================================
// LOGGING & MONITORING
// ============================================================================

const log = {
  info: (msg, data = "") => console.log(`[INFO] ${new Date().toISOString()} | ${msg}`, data),
  error: (msg, err = "") => console.error(`[ERROR] ${new Date().toISOString()} | ${msg}`, err),
  success: (msg, data = "") => console.log(`[✓ SUCCESS] ${new Date().toISOString()} | ${msg}`, data),
};

// ============================================================================
// ANTHROPIC API WRAPPER
// ============================================================================

async function callClaude(userPrompt) {
  try {
    const response = await axios.post(
      "https://api.anthropic.com/v1/messages",
      {
        model: CONFIG.ANTHROPIC_MODEL,
        max_tokens: 2000,
        system: PRECIS_SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: userPrompt,
          },
        ],
      },
      {
        headers: {
          "x-api-key": CONFIG.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        timeout: 30000,
      }
    );

    if (response.data?.content?.[0]?.text) {
      return response.data.content[0].text;
    }

    throw new Error("Invalid Claude API response structure");
  } catch (err) {
    log.error("Claude API call failed", err.message);
    throw err;
  }
}

// ============================================================================
// PRÉCIS API HELPERS
// ============================================================================

async function postToPrecis(contentType, payload) {
  if (!CONFIG.PRECIS_API_KEY) {
    log.error("PRECIS_API_KEY not configured");
    return null;
  }

  try {
    const response = await axios.post(
      `${CONFIG.PRECIS_API_BASE}/community/${contentType}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${CONFIG.PRECIS_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    return response.data;
  } catch (err) {
    log.error(`Failed to post ${contentType} to Précis`, err.message);
    return null;
  }
}

async function getMetrics() {
  if (!CONFIG.PRECIS_API_KEY) {
    log.error("PRECIS_API_KEY not configured");
    return null;
  }

  try {
    const response = await axios.get(
      `${CONFIG.PRECIS_API_BASE}/analytics/metrics`,
      {
        headers: {
          Authorization: `Bearer ${CONFIG.PRECIS_API_KEY}`,
        },
        timeout: 15000,
      }
    );

    return response.data;
  } catch (err) {
    log.error("Failed to fetch metrics", err.message);
    return null;
  }
}

// ============================================================================
// SCHEDULED TASKS
// ============================================================================

/**
 * TASK 1: Daily Content Generation
 * Generates a day's worth of social media content across platforms
 */
async function generateDailyContent() {
  log.info("🚀 STARTING: Daily Content Generation");

  const prompt = `Generate 3 ready-to-post pieces of social media content for Précis TODAY. Choose from this mix:
- 1 TikTok/Reel script idea (max 150 words, hook + pattern + CTA)
- 1 Instagram carousel caption (5-7 slides, educational or entertaining, must feature AI Synopsis Engine)
- 1 Twitter/X thread (6-10 tweets, hot take on book culture or reading trends, include CTA to join Précis)

Requirements:
• Warm, witty, passionate, bookish voice
• 100% spoiler-free
• Highlight the AI Synopsis Engine where relevant
• Include platform-specific hashtags or handles
• Make it feel like authentic book community content, NOT corporate marketing

Output format:
---
## CONTENT PIECE 1: [PLATFORM]
[Content]
---
## CONTENT PIECE 2: [PLATFORM]
[Content]
---
## CONTENT PIECE 3: [PLATFORM]
[Content]
---`;

  try {
    const content = await callClaude(prompt);
    log.success("Daily content generated", "3 pieces created");

    // Parse and store content
    const pieces = content.split("---").filter((p) => p.trim());

    // Send to Précis API (if configured)
    if (CONFIG.PRECIS_API_KEY) {
      for (let i = 0; i < pieces.length; i++) {
        await postToPrecis("content-queue", {
          content: pieces[i],
          platform: detectPlatform(pieces[i]),
          status: "pending-review",
          generated_at: new Date().toISOString(),
        });
      }
    }

    return {
      status: "success",
      pieces_count: pieces.length,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    log.error("Daily content generation failed", err.message);
    return { status: "failed", error: err.message };
  }
}

/**
 * TASK 2: Weekly Growth Strategy
 * Generates strategic recommendations for the week
 */
async function generateWeeklyStrategy() {
  log.info("🚀 STARTING: Weekly Strategy Generation");

  const prompt = `Generate a focused 1-week growth and content strategy for Précis. Include:

1. **Weekly Theme**: Pick a trending book niche or cultural moment (e.g., "Dark Fantasy Discovery Week", "Cozy Mystery Month", "New Author Spotlight")
2. **Community Initiative**: Design 1 viral grassroots campaign (hashtag challenge, book club event, UGC prompt, reading challenge, etc.)
3. **Micro-Influencer Strategy**: List 3 types of creators to target (e.g., "BookTok creators with 100K-500K followers focused on romance", "Indie author communities on Twitter", "Book club Instagram accounts")
4. **Daily Content Angles** (Mon-Fri): 1-sentence content idea per day
5. **Metric Focus**: Which 2 KPIs should we obsess over this week? (engagement rate, new signups, retention, etc.)

Output as structured strategy document, ready to share with the team.`;

  try {
    const strategy = await callClaude(prompt);
    log.success("Weekly strategy generated");

    // Store strategy (in production, save to DB)
    if (CONFIG.PRECIS_API_KEY) {
      await postToPrecis("strategy", {
        content: strategy,
        week_starting: getMonday(new Date()).toISOString(),
        status: "active",
      });
    }

    return {
      status: "success",
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    log.error("Weekly strategy generation failed", err.message);
    return { status: "failed", error: err.message };
  }
}

/**
 * TASK 3: Community Health Check
 * Monitors key community metrics and flags issues
 */
async function communityHealthCheck() {
  log.info("🚀 STARTING: Community Health Check");

  try {
    const metrics = await getMetrics();

    if (!metrics) {
      log.error("Could not fetch metrics for health check");
      return { status: "no-data" };
    }

    const prompt = `Analyze these current Précis metrics and provide a brief health assessment + 2-3 immediate action items:

Metrics:
${JSON.stringify(metrics, null, 2)}

Questions to answer:
1. Is the community healthy? Why/why not?
2. Which metric is concerning (if any)?
3. What's 1 quick win we can execute TODAY to improve engagement?
4. Should we adjust strategy based on these numbers?

Be concise and actionable.`;

    const assessment = await callClaude(prompt);
    log.success("Community health check completed");

    return {
      status: "success",
      assessment: assessment,
      metrics_snapshot: metrics,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    log.error("Community health check failed", err.message);
    return { status: "failed", error: err.message };
  }
}

/**
 * TASK 4: Weekly Engagement Report
 * Generates analytics summary for leadership
 */
async function generateEngagementReport() {
  log.info("🚀 STARTING: Weekly Engagement Report");

  try {
    const metrics = await getMetrics();

    if (!metrics) {
      log.error("Could not fetch metrics for report");
      return { status: "no-data" };
    }

    const prompt = `Create a professional but warm weekly engagement report for Précis leadership.

This Week's Metrics:
${JSON.stringify(metrics, null, 2)}

Report should include:
1. **TL;DR** (1 sentence): Overall community health
2. **Key Wins**: 2-3 highlights (what worked, what went viral, new user insights)
3. **Growth Metrics**: New signups, DAU, retention rate trends
4. **Engagement Hotspots**: Which content/features/niches are driving engagement?
5. **What's Next**: 3 priorities for next week
6. **Quick Stats**: Format as bullet points with numbers

Tone: Professional, data-driven, but keep the book-loving passion alive.`;

    const report = await callClaude(prompt);
    log.success("Weekly engagement report generated");

    // Store report
    if (CONFIG.PRECIS_API_KEY) {
      await postToPrecis("reports", {
        type: "weekly-engagement",
        content: report,
        week_ending: new Date().toISOString(),
      });
    }

    return {
      status: "success",
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    log.error("Weekly engagement report failed", err.message);
    return { status: "failed", error: err.message };
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function detectPlatform(content) {
  if (content.includes("TikTok") || content.includes("Reel")) return "tiktok";
  if (content.includes("Instagram")) return "instagram";
  if (content.includes("Twitter") || content.includes("X")) return "twitter";
  return "generic";
}

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

// ============================================================================
// CRON JOB INITIALIZATION
// ============================================================================

function initializeCrons() {
  log.info("Initializing Précis Agent Cron Jobs");

  // Daily Content Generation
  if (CONFIG.ENABLE_CONTENT_GEN) {
    cron.schedule(CONFIG.DAILY_CONTENT_TIME, generateDailyContent);
    log.info("✓ Daily Content Generation scheduled", CONFIG.DAILY_CONTENT_TIME);
  }

  // Weekly Strategy
  if (CONFIG.ENABLE_STRATEGY) {
    cron.schedule(CONFIG.WEEKLY_STRATEGY_TIME, generateWeeklyStrategy);
    log.info("✓ Weekly Strategy scheduled", CONFIG.WEEKLY_STRATEGY_TIME);
  }

  // Community Health Check (every 6 hours)
  if (CONFIG.ENABLE_COMMUNITY_CHECK) {
    cron.schedule(CONFIG.COMMUNITY_CHECK_TIME, communityHealthCheck);
    log.info("✓ Community Health Check scheduled", CONFIG.COMMUNITY_CHECK_TIME);
  }

  // Weekly Engagement Report
  if (CONFIG.ENABLE_REPORTS) {
    cron.schedule(CONFIG.ENGAGEMENT_REPORT_TIME, generateEngagementReport);
    log.info("✓ Weekly Engagement Report scheduled", CONFIG.ENGAGEMENT_REPORT_TIME);
  }

  log.success("All cron jobs initialized successfully");
}

// ============================================================================
// HEALTH CHECK ENDPOINT (for Render monitoring)
// ============================================================================

function startHealthCheckServer() {
  const http = require("http");

  const server = http.createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "healthy", timestamp: new Date().toISOString() }));
    } else {
      res.writeHead(404);
      res.end("Not found");
    }
  });

  const PORT = process.env.PORT || 3001;
  server.listen(PORT, () => {
    log.success(`Health check server running on port ${PORT}`);
  });
}

// ============================================================================
// STARTUP
// ============================================================================

async function start() {
  log.info("🚀 Précis Agent starting...");

  // Validate config
  if (!CONFIG.ANTHROPIC_API_KEY) {
    log.error("ANTHROPIC_API_KEY not configured");
    process.exit(1);
  }

  // Start health check server
  startHealthCheckServer();

  // Initialize all crons
  initializeCrons();

  // Run one test task on startup (optional)
  if (process.env.RUN_ON_STARTUP === "true") {
    log.info("Running initial tasks on startup...");
    await generateDailyContent();
    await generateWeeklyStrategy();
  }

  log.success("Précis Agent is live and listening for scheduled tasks");
}

// Handle graceful shutdown
process.on("SIGTERM", () => {
  log.info("SIGTERM received, shutting down gracefully");
  process.exit(0);
});

process.on("SIGINT", () => {
  log.info("SIGINT received, shutting down gracefully");
  process.exit(0);
});

// Start
start().catch((err) => {
  log.error("Fatal startup error", err);
  process.exit(1);
});

module.exports = {
  generateDailyContent,
  generateWeeklyStrategy,
  communityHealthCheck,
  generateEngagementReport,
};
