import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';

const PORT = 3000;
const BACKEND_URL = process.env.BACKEND_URL || 'http://backend:8080';
const DATA_FILE = path.join(process.cwd(), 'documents.json');

// Initialize data file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([
    {
      id: '1',
      title: 'Project Proposal 2024',
      lastModified: new Date().toISOString(),
      owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/32/32' },
      starred: true,
      content: '<h1>Project Proposal 2024</h1><p>This is a sample document.</p>'
    },
    {
      id: '2',
      title: 'Team Meeting Notes',
      lastModified: new Date(Date.now() - 3600000).toISOString(),
      owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/32/32' },
      starred: false,
      content: '<h1>Team Meeting Notes</h1><p>Discussed the new UI design.</p>'
    },
    {
      id: '3',
      title: 'Celestial Architecture Spec',
      lastModified: new Date(Date.now() - 86400000).toISOString(),
      owner: { name: 'Elena M.', avatar: 'https://picsum.photos/seed/user2/32/32' },
      starred: true,
      content: '<h1>Celestial Architecture Spec</h1><p>Drafting the new kinetic motion curves.</p>'
    }
  ], null, 2));
}

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  // Proxy to Java Backend if in Docker environment
  if (process.env.USE_BACKEND === 'true') {
    app.use('/api', createProxyMiddleware({
      target: BACKEND_URL,
      changeOrigin: true,
    }));
  } else {
    // API Routes (Local Fallback)
    app.get('/api/documents', (req, res) => {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      res.json(data);
    });

    app.get('/api/documents/:id', (req, res) => {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      const doc = data.find((d: any) => d.id === req.params.id);
      if (doc) {
        res.json(doc);
      } else {
        res.status(404).json({ error: 'Document not found' });
      }
    });

    app.post('/api/documents', (req, res) => {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      const newDoc = {
        id: Math.random().toString(36).substr(2, 9),
        title: req.body.title || 'Untitled Document',
        lastModified: new Date().toISOString(),
        owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/32/32' },
        starred: false,
        content: req.body.content || ''
      };
      data.unshift(newDoc);
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
      res.status(201).json(newDoc);
    });

    app.put('/api/documents/:id', (req, res) => {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      const index = data.findIndex((d: any) => d.id === req.params.id);
      if (index !== -1) {
        data[index] = { ...data[index], ...req.body, lastModified: new Date().toISOString() };
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        res.json(data[index]);
      } else {
        res.status(404).json({ error: 'Document not found' });
      }
    });

    app.delete('/api/documents/:id', (req, res) => {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      const newData = data.filter((d: any) => d.id !== req.params.id);
      fs.writeFileSync(DATA_FILE, JSON.stringify(newData, null, 2));
      res.status(204).send();
    });
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
