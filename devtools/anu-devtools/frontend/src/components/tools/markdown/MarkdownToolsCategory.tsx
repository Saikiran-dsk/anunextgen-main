import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, Grid, List } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

import {
  MarkdownFormatter,
  MarkdownValidator,
  MarkdownViewer,
  MarkdownEditor,
  MarkdownToHtml,
  MarkdownToPdf,
  MarkdownToWord,
  MarkdownToJson,
  MarkdownDiff
} from './index';

interface ToolInfo {
  id: string;
  name: string;
  description: string;
  category: string;
  component: React.ComponentType<any>;
  icon: React.ComponentType<any>;
  tags: string[];
}

const MarkdownToolsCategory: React.FC = () => {
  const { reportError } = useErrorBoundary();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useLocalStorage<string[]>('md-tools-favorites', []);
  const [recentTools, setRecentTools] = useLocalStorage<string[]>('md-tools-recent', []);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const tools: ToolInfo[] = [
    {
      id: 'markdown-formatter',
      name: 'Markdown Formatter',
      description: 'Format and clean Markdown documents',
      category: 'Formatting',
      component: MarkdownFormatter,
      icon: () => <span className="text-sm">M↓</span>,
      tags: ['format', 'clean', 'beautify', 'normalize']
    },
    {
      id: 'markdown-validator',
      name: 'Markdown Validator',
      description: 'Validate Markdown syntax and structure',
      category: 'Validation',
      component: MarkdownValidator,
      icon: () => <span className="text-sm">✓</span>,
      tags: ['validate', 'syntax', 'error', 'check']
    },
    {
      id: 'markdown-viewer',
      name: 'Markdown Viewer',
      description: 'Preview Markdown as rendered HTML',
      category: 'Viewing',
      component: MarkdownViewer,
      icon: () => <span className="text-sm">👁</span>,
      tags: ['view', 'preview', 'render', 'html']
    },
    {
      id: 'markdown-editor',
      name: 'Markdown Editor',
      description: 'Edit Markdown with live preview',
      category: 'Editing',
      component: MarkdownEditor,
      icon: () => <span className="text-sm">✏️</span>,
      tags: ['edit', 'write', 'preview', 'interactive']
    },
    {
      id: 'markdown-to-html',
      name: 'Markdown to HTML',
      description: 'Convert Markdown to HTML',
      category: 'Conversion',
      component: MarkdownToHtml,
      icon: () => <span className="text-sm">⇄</span>,
      tags: ['convert', 'html', 'transform', 'export']
    },
    {
      id: 'markdown-to-pdf',
      name: 'Markdown to PDF',
      description: 'Convert Markdown to PDF document',
      category: 'Conversion',
      component: MarkdownToPdf,
      icon: () => <span className="text-sm">📄</span>,
      tags: ['convert', 'pdf', 'document', 'export']
    },
    {
      id: 'markdown-to-word',
      name: 'Markdown to Word',
      description: 'Convert Markdown to Word document',
      category: 'Conversion',
      component: MarkdownToWord,
      icon: () => <span className="text-sm">📝</span>,
      tags: ['convert', 'word', 'doc', 'export']
    },
    {
      id: 'markdown-to-json',
      name: 'Markdown to JSON',
      description: 'Convert Markdown to structured JSON',
      category: 'Conversion',
      component: MarkdownToJson,
      icon: () => <span className="text-sm">{}</span>,
      tags: ['convert', 'json', 'structured', 'parse']
    },
    {
      id: 'markdown-diff',
      name: 'Markdown Diff',
      description: 'Compare two Markdown documents',
      category: 'Comparison',
      component: MarkdownDiff,
      icon: () => <span className="text-sm">🔍</span>,
      tags: ['diff', 'compare', 'difference', 'visual']
    }
  ];

  const categories = ['all', ...new Set(tools.map(tool => tool.category))];

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFavorite = useCallback((toolId: string) => {
    try {
      setFavorites(prev => prev.includes(toolId) ? prev.filter(id => id !== toolId) : [...prev, toolId]);
    } catch (error) { reportError(error as Error, 'MarkdownToolsCategory.toggleFavorite'); }
  }, [setFavorites, reportError]);

  const markRecent = useCallback((toolId: string) => {
    try {
      setRecentTools(prev => [toolId, ...prev.filter(id => id !== toolId)].slice(0, 10));
    } catch (error) { reportError(error as Error, 'MarkdownToolsCategory.markRecent'); }
  }, [setRecentTools, reportError]);

  const openTool = useCallback((toolId: string) => { setActiveTool(toolId); markRecent(toolId); }, [markRecent]);
  const closeTool = useCallback(() => { setActiveTool(null); }, []);
  const getToolById = useCallback((toolId: string) => tools.find(tool => tool.id === toolId), [tools]);

  const activeToolInfo = activeTool ? getToolById(activeTool) : null;
  const ActiveToolComponent = activeToolInfo?.component;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Markdown Tools</h1><p className="text-sm text-muted-foreground">Comprehensive suite of tools for working with Markdown</p></div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')} className="gap-2">
            {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid className="h-4 w-4" />}{viewMode === 'grid' ? 'List View' : 'Grid View'}
          </Button>
          <Button variant="outline" size="sm" onClick={closeTool} disabled={!activeTool} className="gap-2"><Search className="h-4 w-4" /> Back to Tools</Button>
        </div>
      </div>

      {!activeTool && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Tool Discovery</span>
            <div className="flex gap-2"><span className="text-sm text-muted-foreground">{tools.length} tools</span><span className="text-sm text-muted-foreground">{favorites.length} favorites</span></div>
          </CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input placeholder="Search tools..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
                </div>
              </div>
              <div className="flex gap-2">{categories.map(cat => <Button key={cat} variant={selectedCategory === cat ? "default" : "outline"} size="sm" onClick={() => setSelectedCategory(cat)}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</Button>)}</div>
            </div>
            {recentTools.length > 0 && <div><Label className="text-sm font-semibold mb-2 block">Recently Used</Label>
              <div className="flex flex-wrap gap-2">{recentTools.slice(0, 5).map(toolId => { const tool = getToolById(toolId); if (!tool) return null;
                return <Button key={toolId} variant="outline" size="sm" onClick={() => openTool(toolId)} className="text-xs">{tool.name}</Button>; })}</div></div>}
          </CardContent>
        </Card>
      )}

      {!activeTool && (
        <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
          {filteredTools.map(tool => {
            const isFavorite = favorites.includes(tool.id);
            return (
              <Card key={tool.id} className="hover:shadow-lg transition-shadow">
                <CardHeader><div className="flex items-center justify-between">
                  <div className="flex items-center gap-3"><div className="p-2 bg-muted rounded-lg"><tool.icon /></div>
                    <div><CardTitle className="text-lg">{tool.name}</CardTitle><p className="text-sm text-muted-foreground">{tool.category}</p></div></div>
                  {isFavorite && <span className="text-sm text-muted-foreground">⭐</span>}</div>
                </CardHeader>
                <CardContent className="space-y-4"><p className="text-sm text-muted-foreground">{tool.description}</p>
                  <div className="flex gap-2"><Button onClick={() => openTool(tool.id)} className="flex-1">Open Tool</Button>
                    <Button variant="outline" size="sm" onClick={() => toggleFavorite(tool.id)}>{isFavorite ? 'Remove' : 'Favorite'}</Button></div>
                  <div className="flex flex-wrap gap-1">{tool.tags.slice(0, 3).map(tag => <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>)}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {activeTool && ActiveToolComponent && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div><h2 className="text-xl font-semibold">{activeToolInfo?.name}</h2><p className="text-sm text-muted-foreground">{activeToolInfo?.description}</p></div>
            <div className="flex gap-2"><Badge variant="outline">{activeToolInfo?.category}</Badge>
              <Button variant="outline" size="sm" onClick={() => toggleFavorite(activeTool)}>{favorites.includes(activeTool) ? 'Remove Favorite' : 'Add Favorite'}</Button>
            </div>
          </div>
          <Card><CardContent className="p-0"><ActiveToolComponent /></CardContent></Card>
        </div>
      )}
    </div>
  );
};

export default MarkdownToolsCategory;