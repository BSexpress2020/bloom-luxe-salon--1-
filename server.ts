import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'database.json');

async function startServer() {
  const app = express();
  const PORT = 3000;
  const server = createServer(app);
  const wss = new WebSocketServer({ server });

  app.use(express.json());

  // Broadcast function
  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  // API Routes
  app.get("/api/data", (req, res) => {
    try {
      if (!fs.existsSync(DB_PATH)) {
        // Initialize if not exists
        const initialData = { services: [], staff: [], bookings: [] };
        fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2));
      }
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      res.json(JSON.parse(data));
    } catch (error) {
      console.error("Error reading database:", error);
      res.status(500).json({ error: "Failed to read database" });
    }
  });

  app.post("/api/data", (req, res) => {
    try {
      const newData = req.body;
      fs.writeFileSync(DB_PATH, JSON.stringify(newData, null, 2));
      
      // Notify all clients about the update
      broadcast({ type: 'DATA_UPDATED', payload: newData });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error writing database:", error);
      res.status(500).json({ error: "Failed to write database" });
    }
  });

  app.post("/api/login", (req, res) => {
    try {
      const { username, password } = req.body;
      if (!fs.existsSync(DB_PATH)) {
         return res.status(500).json({ error: "Database not initialized" });
      }
      const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
      const user = data.users?.find((u: any) => u.username === username && u.password === password);
      
      if (user) {
        const { password, ...userWithoutPassword } = user;
        res.json({ success: true, user: userWithoutPassword });
      } else {
        res.status(401).json({ error: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static file serving (if needed in future)
    app.use(express.static('dist'));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
