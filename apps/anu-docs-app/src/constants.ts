import { 
  FileText, 
  Share2, 
  Star, 
  Clock, 
  LayoutGrid, 
  List, 
  Search, 
  Bell, 
  HelpCircle, 
  Settings, 
  Archive, 
  MoreVertical, 
  Plus, 
  Rocket, 
  BarChart3, 
  Terminal, 
  History, 
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  Type as TypeIcon,
  AlignLeft,
  AlignCenter,
  Bold,
  Italic,
  Underline,
  Link2,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Trash2,
  Upload
} from 'lucide-react';

export type ViewType = 'recent' | 'all' | 'shared' | 'starred' | 'editor';

export interface Document {
  id: string;
  title: string;
  description?: string;
  lastModified: string;
  owner: {
    name: string;
    avatar: string;
  };
  type: 'article' | 'spec' | 'proposal' | 'technical' | 'notes' | 'manifest' | 'legal';
  status?: 'active' | 'draft' | 'archived';
  timeSpent?: string;
  sharedWith?: number;
  starred?: boolean;
  content?: string;
}

export const MOCK_DOCUMENTS: Document[] = [
  {
    id: '1',
    title: 'Q4 Strategic Narrative',
    description: 'Building the celestial workspace framework for upcoming release cycles...',
    lastModified: '2026-03-23T09:42:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'article',
    status: 'active',
    timeSpent: '2h 14m',
    starred: true
  },
  {
    id: '2',
    title: 'Kinetic UI Specs',
    description: 'Detailed documentation for glassmorphic elevation and motion curves...',
    lastModified: '2026-03-23T08:45:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'spec',
    status: 'active',
    timeSpent: '45m',
    sharedWith: 4,
    starred: true
  },
  {
    id: '3',
    title: 'Client Proposal - Aetheris',
    lastModified: '2026-03-22T14:20:00Z',
    owner: { name: 'Elena M.', avatar: 'https://picsum.photos/seed/user2/100/100' },
    type: 'proposal',
    timeSpent: '1h 05m'
  },
  {
    id: '4',
    title: 'Technical Onboarding V2',
    lastModified: '2026-03-22T09:15:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'technical',
    timeSpent: '12m'
  },
  {
    id: '5',
    title: 'Meeting Notes: Kickoff',
    lastModified: '2026-03-21T10:00:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'notes',
    starred: true
  },
  {
    id: '6',
    title: 'Project Manifest',
    lastModified: '2026-03-20T16:30:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'manifest',
    starred: true
  },
  {
    id: '7',
    title: 'Terms of Aetheris',
    lastModified: '2026-03-20T11:00:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'legal',
    starred: true
  },
  {
    id: '8',
    title: 'Aetheris Brand Guidelines',
    description: 'Visual identity system including typography, color theory, and celestial iconography...',
    lastModified: '2026-03-19T14:00:00Z',
    owner: { name: 'Sarah J.', avatar: 'https://picsum.photos/seed/user3/100/100' },
    type: 'article',
    starred: false
  },
  {
    id: '9',
    title: 'Infrastructure Manifest v4',
    lastModified: '2026-03-18T09:30:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'manifest',
    starred: false
  },
  {
    id: '10',
    title: 'User Research: Focus States',
    lastModified: '2026-03-17T11:45:00Z',
    owner: { name: 'You', avatar: 'https://picsum.photos/seed/user1/100/100' },
    type: 'technical',
    starred: true
  }
];

export const ICONS = {
  FileText,
  Share2,
  Star,
  Clock,
  LayoutGrid,
  List,
  Search,
  Bell,
  HelpCircle,
  Settings,
  Archive,
  MoreVertical,
  Plus,
  Rocket,
  BarChart3,
  Terminal,
  History,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  TypeIcon,
  AlignLeft,
  AlignCenter,
  Bold,
  Italic,
  Underline,
  Link2,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Trash2,
  Upload
};
