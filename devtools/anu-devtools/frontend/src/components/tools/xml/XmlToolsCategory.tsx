import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Star, Clock, Tag, ArrowUpDown } from 'lucide-react';
import { ToolCard } from './ToolCard';
import { useFavorites } from '@/hooks/useFavorites';
import { useRecentTools } from '@/hooks/useRecentTools';
import { useToolCategories } from '@/hooks/useToolCategories';
import { useToolSearch } from '@/hooks/useToolSearch';
import { useToolNavigation } from '@/hooks/useToolNavigation';
import { useSettings } from '@/hooks/useSettings';
import { Tool } from '@/types/tool';
import { ToolCategory } from '@/types/toolCategory';

// Import all XML tools
import XmlFormatter from './XmlFormatter';
import XmlMinifier from './XmlMinifier';
import XmlViewer from './XmlViewer';
import XmlPrettyPrint from './XmlPrettyPrint';
import XmlValidator from './XmlValidator';
import XmlEditor from './XmlEditor';
import XmlParser from './XmlParser';
import WsdlFormatter from './WsdlFormatter';
import SoapFormatter from './SoapFormatter';
import XPathTester from './XPathTester';

const XML_TOOLS: Tool[] = [
  {
    id: 'xml-formatter',
    name: 'XML Formatter',
    description: 'Format and beautify XML with customizable indentation',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['format', 'beautify', 'validate'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xml-formatter:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'xml-minifier',
    name: 'XML Minify',
    description: 'Remove all whitespace and comments from XML',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['minify', 'compress', 'optimize'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xml-minifier:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'xml-viewer',
    name: 'XML Viewer',
    description: 'Interactive tree view of XML structure',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['viewer', 'tree', 'structure'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xml-viewer:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'xml-pretty-print',
    name: 'XML Pretty Print',
    description: 'Human-readable XML formatting with advanced options',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['format', 'pretty', 'readable'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xml-pretty-print:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'xml-validator',
    name: 'XML Validator',
    description: 'Validate XML against XSD schema',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['validate', 'schema', 'xsd'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xml-validator:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'xml-editor',
    name: 'XML Editor',
    description: 'Interactive XML editing with tree and code views',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['editor', 'interactive', 'tree'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xml-editor:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'xml-parser',
    name: 'XML Parser',
    description: 'Parse XML with detailed error reporting',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['parse', 'error', 'reporting'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xml-parser:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'wsdl-formatter',
    name: 'WSDL Formatter',
    description: 'Format WSDL documents with SOAP-specific formatting',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['wsdl', 'soap', 'format'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:wsdl-formatter:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'soap-formatter',
    name: 'SOAP Formatter',
    description: 'Format SOAP messages with envelope-specific formatting',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['soap', 'envelope', 'format'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:soap-formatter:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  },
  {
    id: 'xpath-tester',
    name: 'XPath Tester',
    description: 'Test XPath expressions against XML documents',
    category: 'xml-tools',
    icon: 'xml',
    tags: ['xpath', 'test', 'expression'],
    inputTypes: ['text', 'file'],
    outputTypes: ['text'],
    maxFileSize: 50000000,
    requiresAuth: false,
    permissions: ['tools:xpath-tester:execute'],
    tenantFeatures: ['xml-tools'],
    usageLimits: {
      dailyExecutions: 1000,
      fileSizeLimit: 50000000
    }
  }
];

const XML_CATEGORY: ToolCategory = {
  id: 'xml-tools',
  name: 'XML Tools',
  description: 'Tools for working with XML data',
  icon: 'xml',
  toolCount: 10,
  tenantFeatures: ['xml-tools'],
  accessLevel: 'full'
};

export default function XmlToolsCategory() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'recent' | 'favorites'>('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const { recentTools, addToRecent } = useRecentTools();
  const { categories } = useToolCategories();
  const { filteredTools } = useToolSearch(XML_TOOLS, searchQuery, selectedCategory);
  const { navigateToTool } = useToolNavigation();
  const { settings } = useSettings();

  // Sort tools based on selected criteria
  const sortedTools = React.useMemo(() => {
    const tools = [...filteredTools];
    
    switch (sortBy) {
      case 'name':
        return tools.sort((a, b) => a.name.localeCompare(b.name));
      case 'recent':
        return tools.sort((a, b) => {
          const aRecent = recentTools.findIndex(t => t.id === a.id);
          const bRecent = recentTools.findIndex(t => t.id === b.id);
          if (aRecent === -1 && bRecent === -1) return a.name.localeCompare(b.name);
          if (aRecent === -1) return 1;
          if (bRecent === -1) return -1;
          return aRecent - bRecent;
        });
      case 'favorites':
        return tools.sort((a, b) => {
          const aFav = favorites.some(f => f.toolId === a.id);
          const bFav = favorites.some(f => f.toolId === b.id);
          if (aFav && !bFav) return -1;
          if (!aFav && bFav) return 1;
          return a.name.localeCompare(b.name);
        });
      default:
        return tools;
    }
  }, [filteredTools, sortBy, recentTools, favorites]);

  // Categorize tools by subcategory
  const categorizedTools = React.useMemo(() => {
    const categories: { [key: string]: Tool[] } = {
      'Formatters & Viewers': sortedTools.filter(t => 
        ['xml-formatter', 'xml-pretty-print', 'xml-viewer', 'wsdl-formatter', 'soap-formatter'].includes(t.id)
      ),
      'Editors & Parsers': sortedTools.filter(t => 
        ['xml-editor', 'xml-parser', 'xml-validator'].includes(t.id)
      ),
      'Specialized Tools': sortedTools.filter(t => 
        ['xpath-tester', 'xml-minifier'].includes(t.id)
      )
    };
    
    return Object.entries(categories).filter(([_, tools]) => tools.length > 0);
  }, [sortedTools]);

  const handleToolClick = (tool: Tool) => {
    addToRecent(tool);
    navigateToTool(tool.id);
  };

  const handleFavoriteToggle = (tool: Tool) => {
    toggleFavorite(tool.id);
  };

  const getToolComponent = (toolId: string) => {
    switch (toolId) {
      case 'xml-formatter':
        return <XmlFormatter />;
      case 'xml-minifier':
        return <XmlMinifier />;
      case 'xml-viewer':
        return <XmlViewer />;
      case 'xml-pretty-print':
        return <XmlPrettyPrint />;
      case 'xml-validator':
        return <XmlValidator />;
      case 'xml-editor':
        return <XmlEditor />;
      case 'xml-parser':
        return <XmlParser />;
      case 'wsdl-formatter':
        return <WsdlFormatter />;
      case 'soap-formatter':
        return <SoapFormatter />;
      case 'xpath-tester':
        return <XPathTester />;
      default:
        return <div>Tool not found</div>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">XML Tools</h1>
          <p className="text-muted-foreground">
            Tools for working with XML data - formatting, validation, parsing, and more
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
            {XML_TOOLS.length} tools
          </span>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search XML tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="name">Sort by Name</option>
                <option value="recent">Sort by Recent</option>
                <option value="favorites">Sort by Favorites</option>
              </select>
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                onClick={() => setViewMode('grid')}
                className="flex-1"
              >
                Grid
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                onClick={() => setViewMode('list')}
                className="flex-1"
              >
                List
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="tools" className="space-y-4">
        <TabsList>
          <TabsTrigger value="tools">Tools</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
        </TabsList>

        <TabsContent value="tools" className="space-y-6">
          {categorizedTools.map(([categoryName, tools]) => (
            <div key={categoryName} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{categoryName}</h2>
                <span className="text-sm text-muted-foreground">
                  {tools.length} tools
                </span>
              </div>
              
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      isFavorite={isFavorite(tool.id)}
                      onFavoriteToggle={handleFavoriteToggle}
                      onToolClick={handleToolClick}
                      recentTools={recentTools}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {tools.map((tool) => (
                    <ToolCard
                      key={tool.id}
                      tool={tool}
                      isFavorite={isFavorite(tool.id)}
                      onFavoriteToggle={handleFavoriteToggle}
                      onToolClick={handleToolClick}
                      recentTools={recentTools}
                      variant="list"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </TabsContent>

        <TabsContent value="favorites" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Favorite XML Tools</h2>
            <span className="text-sm text-muted-foreground">
              {favorites.filter(f => XML_TOOLS.some(t => t.id === f.toolId)).length} tools
            </span>
          </div>
          
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {XML_TOOLS.filter(tool => isFavorite(tool.id)).map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  isFavorite={true}
                  onFavoriteToggle={handleFavoriteToggle}
                  onToolClick={handleToolClick}
                  recentTools={recentTools}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {XML_TOOLS.filter(tool => isFavorite(tool.id)).map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  isFavorite={true}
                  onFavoriteToggle={handleFavoriteToggle}
                  onToolClick={handleToolClick}
                  recentTools={recentTools}
                  variant="list"
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="recent" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recently Used XML Tools</h2>
            <span className="text-sm text-muted-foreground">
              {recentTools.filter(t => XML_TOOLS.some(tool => tool.id === t.id)).length} tools
            </span>
          </div>
          
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentTools
                .filter(tool => XML_TOOLS.some(t => t.id === tool.id))
                .map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    isFavorite={isFavorite(tool.id)}
                    onFavoriteToggle={handleFavoriteToggle}
                    onToolClick={handleToolClick}
                    recentTools={recentTools}
                  />
                ))}
            </div>
          ) : (
            <div className="space-y-2">
              {recentTools
                .filter(tool => XML_TOOLS.some(t => t.id === tool.id))
                .map((tool) => (
                  <ToolCard
                    key={tool.id}
                    tool={tool}
                    isFavorite={isFavorite(tool.id)}
                    onFavoriteToggle={handleFavoriteToggle}
                    onToolClick={handleToolClick}
                    recentTools={recentTools}
                    variant="list"
                  />
                ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}