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
  YamlFormatter,
  YamlValidator,
  YamlViewer,
  YamlParser,
  YamlEditor,
  YamlToJson,
  YamlToXml,
  YamlToCsv,
  YamlDiff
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

const YamlToolsCategory: React.FC = () => {
  const { reportError } = useErrorBoundary();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useLocalStorage<string[]>('yaml-tools-favorites', []);
  const [recentTools, setRecentTools] = useLocalStorage<string[]>('yaml-tools-recent', []);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const tools: ToolInfo[] = [
    {
      id: 'yaml-formatter',
      name: 'YAML Formatter',
      description: 'Format and beautify YAML with customizable indentation',
      category: 'Formatting',
      component: YamlFormatter,
      icon: () => <span className="text-sm">{}</span>,
      tags: ['format', 'beautify', 'indent', 'pretty']
    },
    {
      id: 'yaml-validator',
      name: 'YAML Validator',
      description: 'Validate YAML syntax and identify errors',
      category: 'Validation',
      component: YamlValidator,
      icon: () => <span className="text-sm">✓</span>,
      tags: ['validate', 'syntax', 'error', 'check']
    },
    {
      id: 'yaml-viewer',
      name: 'YAML Viewer',
      description: 'Interactive tree view of YAML structure',
      category: 'Viewing',
      component: YamlViewer,
      icon: () => <span className="text-sm">👁</span>,
      tags: ['view', 'tree', 'structure', 'explore']
    },
    {
      id: 'yaml-parser',
      name: 'YAML Parser',
      description: 'Parse YAML with detailed error reporting',
      category: 'Parsing',
      component: YamlParser,
      icon: () => <span className="text-sm">[]</span>,
      tags: ['parse', 'structure', 'explore', 'analyze']
    },
    {
      id: 'yaml-editor',
      name: 'YAML Editor',
      description: 'Interactive YAML editing with live preview',
      category: 'Editing',
      component: YamlEditor,
      icon: () => <span className="text-sm">✏️</span>,
      tags: ['edit', 'live', 'preview', 'interactive']
    },
    {
      id: 'yaml-to-json',
      name: 'YAML to JSON',
      description: 'Convert YAML to JSON format',
      category: 'Conversion',
      component: YamlToJson,
      icon: () => <span className="text-sm">⇄</span>,
      tags: ['convert', 'json', 'transform', 'format']
    },
    {
      id: 'yaml-to-xml',
      name: 'YAML to XML',
      description: 'Convert YAML to XML format',
      category: 'Conversion',
      component: YamlToXml,
      icon: () => <span className="text-sm">⇄</span>,
      tags: ['convert', 'xml', 'transform', 'format']
    },
    {
      id: 'yaml-to-csv',
      name: 'YAML to CSV',
      description: 'Convert YAML to CSV format',
      category: 'Conversion',
      component: YamlToCsv,
      icon: () => <span className="text-sm">📊</span>,
      tags: ['convert', 'csv', 'spreadsheet', 'data']
    },
    {
      id: 'yaml-diff',
      name: 'YAML Diff',
      description: 'Compare two YAML documents with visual diff',
      category: 'Comparison',
      component: YamlDiff,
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
    } catch (error) { reportError(error as Error, 'YamlToolsCategory.toggleFavorite'); }
  }, [setFavorites, reportError]);

  const markRecent = useCallback((toolId: string) => {
    try {
      setRecentTools(prev => [toolId, ...prev.filter(id => id !== toolId)].slice(0, 10));
    } catch (error) { reportError(error as Error, 'YamlToolsCategory.markRecent'); }
  }, [setRecentTools, reportError]);

  const openTool = useCallback((toolId: string) => { setActiveTool(toolId); markRecent(toolId); }, [markRecent]);
  const closeTool = useCallback(() => { setActiveTool(null); }, []);
  const getToolById = useCallback((toolId: string) => tools.find(tool => tool.id === toolId), [tools]);

  const activeToolInfo = activeTool ? getToolById(activeTool) : null;
  const ActiveToolComponent = activeToolInfo?.component;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">YAML Tools</h1><p className="text-sm text-muted-foreground">Comprehensive suite of tools for working with YAML data</p></div>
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

export default YamlToolsCategory;