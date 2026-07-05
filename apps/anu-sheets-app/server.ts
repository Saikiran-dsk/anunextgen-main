import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory data store
  let sheets = [
    {
      id: '1',
      title: 'Q4 Financials',
      owner: 'Alex Vance',
      ownerAvatar: 'https://picsum.photos/seed/alex/100/100',
      modifiedAt: '2h ago',
      type: 'financial',
      tabs: 24,
      rows: '1.2M',
      isUrgent: true,
      category: 'SYSTEMS',
      previewImage: 'https://picsum.photos/seed/finance/400/200',
      isStarred: true
    },
    {
      id: '2',
      title: '2023 Tax Prep',
      owner: 'John Doe',
      modifiedAt: 'Oct 12',
      type: 'tax',
      tabs: 8,
      rows: '450k',
      isConfidential: true,
      category: 'FINANCE',
      previewImage: 'https://picsum.photos/seed/tax/400/200',
      isStarred: true
    },
    {
      id: '3',
      title: 'Marketing ROI Tracker',
      owner: 'Sarah Jenkins',
      ownerAvatar: 'https://picsum.photos/seed/sarah/100/100',
      modifiedAt: '5d ago',
      type: 'marketing',
      tabs: 42,
      rows: '8.5M',
      isLocked: true,
      category: 'MARKETING',
      previewImage: 'https://picsum.photos/seed/marketing/400/200',
      isStarred: false
    },
    {
      id: '4',
      title: 'Engineering Backlog',
      owner: 'Michael Chen',
      ownerAvatar: 'https://picsum.photos/seed/mike/100/100',
      modifiedAt: '1h ago',
      type: 'engineering',
      tabs: 12,
      rows: '12k',
      category: 'GLOBAL',
      previewImage: 'https://picsum.photos/seed/engineering/400/200',
      isStarred: false
    },
    {
      id: '5',
      title: 'Project Roadmap',
      owner: 'Team',
      modifiedAt: 'Yesterday',
      type: 'roadmap',
      tabs: 3,
      rows: '12k',
      previewImage: 'https://picsum.photos/seed/roadmap/400/200',
      isStarred: true
    }
  ];

  // Spreadsheet data store
  const spreadsheetData: Record<string, any> = {};

  let activities = [
    {
      id: 'a1',
      sheetId: '1',
      title: 'Q4 Financial Projections',
      description: 'Modified SUM formula in Revenue Forecast sheet and updated 12 dependent cells.',
      time: '10:42 AM',
      duration: '2h 15m active',
      category: 'Finance_v2',
      iconName: 'Edit3',
      iconColor: 'text-primary',
      group: 'Today'
    },
    {
      id: 'a2',
      sheetId: '4',
      title: 'Engineering Backlog',
      description: 'Edited row 14 to include new cohort data for October beta testers.',
      time: '09:15 AM',
      duration: '45m active',
      category: 'Self',
      iconName: 'Table',
      iconColor: 'text-tertiary',
      group: 'Today'
    },
    {
      id: 'a3',
      sheetId: '5',
      title: 'Project Roadmap',
      description: 'Shared workbook with marketing-team@anugroup.io with editor permissions.',
      time: '4:50 PM',
      duration: '12m session',
      category: 'Synced',
      iconName: 'Share2',
      iconColor: 'text-secondary',
      group: 'Yesterday'
    }
  ];

  let sharedFiles = [
    {
      id: 's1',
      title: 'Q4 Financial Forecast',
      department: 'Finance Dept',
      sharedBy: 'Sarah Jenkins',
      sharedByAvatar: 'https://picsum.photos/seed/sarah/100/100',
      dateShared: 'Oct 24, 2023',
      accessLevel: 'Editor',
      iconName: 'Table',
      iconColor: 'text-cyan-400'
    },
    {
      id: 's2',
      title: 'User Growth Analysis',
      department: 'Product Team',
      sharedBy: 'Michael Chen',
      sharedByAvatar: 'https://picsum.photos/seed/mike/100/100',
      dateShared: 'Oct 22, 2023',
      accessLevel: 'Viewer',
      iconName: 'LayoutGrid',
      iconColor: 'text-violet-400'
    },
    {
      id: 's3',
      title: 'Inventory Audit v2',
      department: 'Warehouse Ops',
      sharedBy: 'Aria Varna',
      sharedByAvatar: 'https://picsum.photos/seed/aria/100/100',
      dateShared: 'Oct 19, 2023',
      accessLevel: 'Editor',
      iconName: 'Layers',
      iconColor: 'text-tertiary'
    }
  ];

  // API Routes
  app.get("/api/sheets", (req, res) => {
    res.json(sheets);
  });

  app.post("/api/sheets", (req, res) => {
    const newSheet = {
      id: String(Date.now()),
      owner: 'Current User',
      modifiedAt: 'Just now',
      tabs: 1,
      rows: '0',
      isStarred: false,
      ...req.body
    };
    sheets.unshift(newSheet);
    
    // Add activity
    activities.unshift({
      id: String(Date.now() + 1),
      sheetId: newSheet.id,
      title: newSheet.title,
      description: 'Created a new sheet.',
      time: new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric' }).format(new Date()),
      duration: '0m active',
      category: 'Self',
      iconName: 'Plus',
      iconColor: 'text-primary',
      group: 'Today'
    });

    res.status(201).json(newSheet);
  });

  app.patch("/api/sheets/:id", (req, res) => {
    const { id } = req.params;
    const index = sheets.findIndex(s => s.id === id);
    if (index !== -1) {
      sheets[index] = { ...sheets[index], ...req.body };
      res.json(sheets[index]);
    } else {
      res.status(404).json({ error: "Sheet not found" });
    }
  });

  app.delete("/api/sheets/:id", (req, res) => {
    const { id } = req.params;
    sheets = sheets.filter(s => s.id !== id);
    res.status(204).send();
  });

  // Spreadsheet data endpoints
  app.get("/api/spreadsheet/:id", (req, res) => {
    const { id } = req.params;
    res.json(spreadsheetData[id] || []);
  });

  app.post("/api/spreadsheet/:id", (req, res) => {
    const { id } = req.params;
    spreadsheetData[id] = req.body;
    res.status(200).json({ status: "saved" });
  });

  app.get("/api/activities", (req, res) => {
    res.json(activities);
  });

  app.post("/api/activities", (req, res) => {
    const newActivity = {
      id: String(Date.now()),
      ...req.body
    };
    activities.unshift(newActivity);
    res.status(201).json(newActivity);
  });

  app.get("/api/shared", (req, res) => {
    res.json(sharedFiles);
  });

  app.post("/api/shared", (req, res) => {
    const newSharedFile = {
      id: String(Date.now()),
      ...req.body
    };
    sharedFiles.unshift(newSharedFile);
    res.status(201).json(newSharedFile);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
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
