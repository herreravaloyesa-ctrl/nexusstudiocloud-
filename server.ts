import express from "express";
import path from "path";
import fs from "fs";

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json());
  const PORT = 3000;

  const configPath = path.join(process.cwd(), "config.json");
  const usersPath = path.join(process.cwd(), "users.json");

  // API Route to get configuration globally
  app.get("/api/config", (req, res) => {
    if (fs.existsSync(configPath)) {
      try {
        const data = fs.readFileSync(configPath, "utf-8");
        return res.json(JSON.parse(data));
      } catch (e) {
        console.error("Error reading config.json:", e);
      }
    }
    return res.json({});
  });

  // API Route to save configuration globally
  app.post("/api/config", (req, res) => {
    try {
      fs.writeFileSync(configPath, JSON.stringify(req.body, null, 2), "utf-8");
      return res.json({ success: true });
    } catch (e) {
      console.error("Error writing config.json:", e);
      return res.status(500).json({ error: "Failed to save configuration on server" });
    }
  });

  // API Route to get registered users globally
  app.get("/api/users", (req, res) => {
    if (fs.existsSync(usersPath)) {
      try {
        const data = fs.readFileSync(usersPath, "utf-8");
        const parsed = JSON.parse(data);
        return res.json(parsed);
      } catch (e) {
        console.error("Error reading users.json:", e);
      }
    }
    return res.json({});
  });

  // API Route to save registered users globally
  app.post("/api/users", (req, res) => {
    try {
      const users = req.body || {};
      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), "utf-8");
      return res.json({ success: true });
    } catch (e) {
      console.error("Error writing users.json:", e);
      return res.status(500).json({ error: "Failed to save users on server" });
    }
  });

  // --- BOSS TRACKING SYSTEM ---
  interface BossRecord {
    boss: string;
    sea: string;
    jobId: string;
    placeId: string;
    players: number;
    username: string;
    level: number;
    createdAt: number;
    updatedAt: number;
    status: string;
  }

  const activeBosses = new Map<string, BossRecord>();
  const API_TOKEN = "aslandavid_2010";

  // Middleware for boss routes to check token (only required for write operations)
  const bossAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.method === "GET") {
      return next();
    }
    const auth = req.headers.authorization;
    if (auth !== `Bearer ${API_TOKEN}` && auth !== API_TOKEN) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    next();
  };

  app.use("/api/boss", bossAuth);

  app.post("/api/boss/spawn", (req, res) => {
    const { boss, sea, jobId, placeId, players, username, level } = req.body;
    if (!boss || !jobId) return res.status(400).json({ error: "Missing boss or jobId" });

    const key = `${jobId}_${boss}`;
    const record: BossRecord = {
      boss,
      sea: sea || "Unknown",
      jobId,
      placeId: placeId || "",
      players: players || 1,
      username: username || "Unknown",
      level: level || 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: "Alive"
    };

    activeBosses.set(key, record);
    res.json({ success: true, record });
  });

  app.post("/api/boss/heartbeat", (req, res) => {
    const { boss, jobId } = req.body;
    const key = `${jobId}_${boss}`;
    const record = activeBosses.get(key);
    if (record) {
      record.updatedAt = Date.now();
      activeBosses.set(key, record);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Boss not found" });
    }
  });

  app.post("/api/boss/dead", (req, res) => {
    const { boss, jobId } = req.body;
    const key = `${jobId}_${boss}`;
    if (activeBosses.has(key)) {
      activeBosses.delete(key);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Boss not found" });
    }
  });

  app.get("/api/bosses", (req, res) => {
    const { sea, boss } = req.query;
    let list = Array.from(activeBosses.values());

    if (sea) {
      list = list.filter(b => b.sea === sea);
    }
    if (boss) {
      list = list.filter(b => b.boss === boss);
    }

    list.sort((a, b) => b.createdAt - a.createdAt);
    res.json(list);
  });

  // Cleanup interval for bosses without heartbeat (60 seconds)
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of activeBosses.entries()) {
      if (now - record.updatedAt > 60000) {
        activeBosses.delete(key);
      }
    }
  }, 10000);
  // ----------------------------

  // Discord OAuth Setup
  const discordClientId = process.env.DISCORD_CLIENT_ID;
  const discordClientSecret = process.env.DISCORD_CLIENT_SECRET;

  const getCleanAppUrl = (req: express.Request): string => {
    let appUrl = process.env.APP_URL || "";
    if (appUrl) {
      appUrl = appUrl.trim();
      if (!/^https?:\/\//i.test(appUrl)) {
        appUrl = `https://${appUrl}`;
      }
      return appUrl.replace(/\/$/, "");
    }

    const host = req.get("host") || "";
    const isLocalhost = host.includes("localhost") || host.includes("127.0.0.1") || host.includes("3000");
    const inferredProtocol = isLocalhost ? "http" : "https";
    return `${inferredProtocol}://${host}`.replace(/\/$/, "");
  };

  app.get("/api/auth/discord/url", (req, res) => {
    if (!discordClientId) {
      return res.status(500).json({ error: "Missing DISCORD_CLIENT_ID" });
    }
    
    const appUrl = getCleanAppUrl(req);
    const redirectUri = `${appUrl}/api/auth/discord/callback`;
    console.log("Discord Auth URL requested. Redirect URI will be:", redirectUri);

    const params = new URLSearchParams({
      client_id: discordClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "identify email",
    });

    const authUrl = `https://discord.com/api/oauth2/authorize?${params}`;
    res.json({ url: authUrl });
  });

  app.get("/api/auth/discord/callback", async (req, res) => {
    const { code } = req.query;

    if (!code) {
      return res.send(`
        <html><body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', error: 'No code provided' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        </body></html>
      `);
    }

    try {
      const appUrl = getCleanAppUrl(req);
      const redirectUri = `${appUrl}/api/auth/discord/callback`;
      console.log("Discord Callback invoked. Redirect URI used for token:", redirectUri);

      const params = new URLSearchParams({
        client_id: discordClientId!,
        client_secret: discordClientSecret!,
        grant_type: "authorization_code",
        code: code as string,
        redirect_uri: redirectUri,
      });

      const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
      });

      if (!tokenResponse.ok) {
        throw new Error("Failed to exchange code for token");
      }

      const tokenData = await tokenResponse.json();
      
      const userResponse = await fetch("https://discord.com/api/users/@me", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      if (!userResponse.ok) {
        throw new Error("Failed to fetch user data");
      }

      const userData = await userResponse.json();

      res.send(`
        <html><body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', user: ${JSON.stringify(userData)} }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>Authentication successful. This window should close automatically.</p>
        </body></html>
      `);
    } catch (error) {
      console.error("OAuth callback error:", error);
      res.send(`
        <html><body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'OAUTH_AUTH_ERROR', error: 'Authentication failed' }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        </body></html>
      `);
    }
  });

  const isCompiled = process.argv[1] && process.argv[1].endsWith('server.cjs');

  if (!isCompiled) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
