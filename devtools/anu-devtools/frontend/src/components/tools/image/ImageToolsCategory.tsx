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
  ImageFormatter,
  ImageValidator,
  ImageViewer,
  ImageEditor,
  ImageToBase64,
  ImageCompressor,
  ImageResizer,
  ImageConverter,
  ImageMetadata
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

const ImageToolsCategory: React.FC = () => {
  const { reportError } = useErrorBoundary();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useLocalStorage<string[]>('img-tools-favorites', []);
  const [recentTools, setRecentTools] = useLocalStorage<string[]>('img-tools-recent', []);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const tools: ToolInfo[] = [
    {
      id: 'image-formatter',
      name: 'Image Formatter',
      description: 'Format and convert images',
      category: 'Formatting',
      component: ImageFormatter,
      icon: () => <span className="text-sm">🖼️</span>,
      tags: ['format', 'convert', 'quality', 'optimize']
    },
    {
      id: 'image-validator',
      name: 'Image Validator',
      description: 'Validate image files',
      category: 'Validation',
      component: ImageValidator,
      icon: () => <span className="text-sm">✓</span>,
      tags: ['validate', 'check', 'verify', 'file']
    },
    {
      id: 'image-viewer',
      name: 'Image Viewer',
      description: 'View images with zoom controls',
      category: 'Viewing',
      component: ImageViewer,
      icon: () => <span className="text-sm">👁</span>,
      tags: ['view', 'zoom', 'preview', 'display']
    },
    {
      id: 'image-editor',
      name: 'Image Editor',
      description: 'Edit images with filters and transforms',
      category: 'Editing',
      component: ImageEditor,
      icon: () => <span className="text-sm">✏️</span>,
      tags: ['edit', 'filter', 'brightness', 'contrast', 'rotate']
    },
    {
      id: 'image-to-base64',
      name: 'Image to Base64',
      description: 'Convert images to Base64 encoded strings',
      category: 'Conversion',
      component: ImageToBase64,
      icon: () => <span className="text-sm">🔢</span>,
      tags: ['base64', 'encode', 'convert', 'string']
    },
    {
      id: 'image-compressor',
      name: 'Image Compressor',
      description: 'Compress images by reducing quality and dimensions',
      category: 'Compression',
      component: ImageCompressor,
      icon: () => <span className="text-sm">📦</span>,
      tags: ['compress', 'reduce', 'optimize', 'shrink']
    },
    {
      id: 'image-resizer',
      name: 'Image Resizer',
      description: 'Resize images to specific dimensions',
      category: 'Resizing',
      component: ImageResizer,
      icon: () => <span className="text-sm">📐</span>,
      tags: ['resize', 'scale', 'dimensions', 'aspect']
    },
    {
      id: 'image-converter',
      name: 'Image Converter',
      description: 'Convert images between formats',
      category: 'Conversion',
      component: ImageConverter,
      icon: () => <span className="text-sm">🔄</span>,
      tags: ['convert', 'format', 'png', 'jpg', 'webp']
    },
    {
      id: 'image-metadata',
      name: 'Image Metadata',
      description: 'View image metadata and properties',
      category: 'Analysis',
      component: ImageMetadata,
      icon: () => <span className="text-sm">ℹ️</span>,
      tags: ['metadata', 'info', 'properties', 'exif']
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
    } catch (error) { reportError(error as Error, 'ImageToolsCategory.toggleFavorite'); }
  }, [setFavorites, reportError]);

  const markRecent = useCallback((toolId: string) => {
    try {
      setRecentTools(prev => [toolId, ...prev.filter(id => id !== toolId)].slice(0, 10));
    } catch (error) { reportError(error as Error, 'ImageToolsCategory.markRecent'); }
  }, [setRecentTools, reportError]);

  const openTool = useCallback((toolId: string) => { setActiveTool(toolId); markRecent(toolId); }, [markRecent]);
  const closeTool = useCallback(() => { setActiveTool(null); }, []);
  const getToolById = useCallback((toolId: string) => tools.find(tool => tool.id === toolId), [tools]);

  const activeToolInfo = activeTool ? getToolById(activeTool) : null;
  const ActiveToolComponent = activeToolInfo?.component;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Tools</h1><p className="text-sm text-muted-foreground">Comprehensive suite of tools for working with images</p></div>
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

export default ImageToolsCategory;