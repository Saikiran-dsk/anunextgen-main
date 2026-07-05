import { 
  LayoutGrid, 
  Users, 
  Star, 
  History, 
  Settings, 
  Cloud, 
  Search, 
  HelpCircle, 
  Filter, 
  Download, 
  Plus, 
  MoreVertical, 
  Edit3, 
  Table, 
  Share2, 
  CheckCircle2, 
  Calculator, 
  Sparkles,
  Eye,
  MessageSquare,
  Bell,
  Layers,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  Bold,
  Italic,
  Underline,
  Type,
  PaintBucket,
  AlignCenter,
  AlignLeft,
  DollarSign,
  Percent,
  ExternalLink
} from 'lucide-react';

export type ViewType = 'all' | 'shared' | 'starred' | 'recent' | 'editor';

export interface Sheet {
  id: string;
  title: string;
  owner: string;
  ownerAvatar?: string;
  modifiedAt: string;
  type: 'financial' | 'tax' | 'marketing' | 'engineering' | 'roadmap';
  tabs: number;
  rows: string;
  isUrgent?: boolean;
  isConfidential?: boolean;
  isLocked?: boolean;
  isStarred?: boolean;
  category?: string;
  previewImage?: string;
}

export interface Activity {
  id: string;
  sheetId?: string;
  title: string;
  description: string;
  time: string;
  duration: string;
  category: string;
  icon: any;
  iconColor: string;
  group: 'Today' | 'Yesterday' | 'Earlier this week';
}

export interface SharedFile {
  id: string;
  title: string;
  department: string;
  sharedBy: string;
  sharedByAvatar?: string;
  dateShared: string;
  accessLevel: 'Editor' | 'Viewer';
  icon: any;
  iconColor: string;
}

export const MOCK_SHEETS: Sheet[] = [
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
    previewImage: 'https://picsum.photos/seed/finance/400/200'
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
    previewImage: 'https://picsum.photos/seed/tax/400/200'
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
    previewImage: 'https://picsum.photos/seed/marketing/400/200'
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
    previewImage: 'https://picsum.photos/seed/engineering/400/200'
  },
  {
    id: '5',
    title: 'Project Roadmap',
    owner: 'Team',
    modifiedAt: 'Yesterday',
    type: 'roadmap',
    tabs: 3,
    rows: '12k',
    previewImage: 'https://picsum.photos/seed/roadmap/400/200'
  }
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    sheetId: '1',
    title: 'Q4 Financial Projections',
    description: 'Modified SUM formula in Revenue Forecast sheet and updated 12 dependent cells.',
    time: '10:42 AM',
    duration: '2h 15m active',
    category: 'Finance_v2',
    icon: Edit3,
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
    icon: Table,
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
    icon: Share2,
    iconColor: 'text-secondary',
    group: 'Yesterday'
  }
];

export const MOCK_SHARED: SharedFile[] = [
  {
    id: 's1',
    title: 'Q4 Financial Forecast',
    department: 'Finance Dept',
    sharedBy: 'Sarah Jenkins',
    sharedByAvatar: 'https://picsum.photos/seed/sarah/100/100',
    dateShared: 'Oct 24, 2023',
    accessLevel: 'Editor',
    icon: Table,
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
    icon: LayoutGrid,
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
    icon: Layers,
    iconColor: 'text-tertiary'
  }
];
