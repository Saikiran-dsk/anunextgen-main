import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, Filter, Grid, List, Plus, Settings } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

// Import all JSON tools
import {
  JsonFormatter,
  JsonValidator,
  JsonParser,
  JsonMinifier,
  JsonPrettyPrinter,
  JsonToXmlConverter,
  JsonToYamlConverter,
  JsonToHtmlConverter,
  JsonToMarkdownConverter,
  JsonToExcelConverter,
  JsonToSqlQueryBuilder,
  JsonToCsvConverter,
  JsonSchemaValidator,
  JsonDiffTool,
  JsonPathEvaluator,
  JsonMerger,
  JsonSplitter,
  JsonFlattener,
  JsonUnflattener,
  JsonArrayTools,
  JsonObjectTools,
  JsonStringTools,
  JsonNumberTools,
  JsonBooleanTools,
  JsonNullTools,
  JsonDateTools,
  JsonReader,
  JsonEditor,
  JsonStringify,
  JsonSorter,
  Json5Formatter,
  Json5Validator
} from './json-tools';

interface ToolCategory {
  name: string;
  tools: ToolInfo[];
}

interface ToolInfo {
  id: string;
  name: string;
  description: string;
  category: string;
  component: React.ComponentType<any>;
  icon: React.ComponentType<any>;
  tags: string[];
}

const JsonToolsCategory: React.FC = () => {
  const { reportError } = useErrorBoundary();
  
  // State management
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favorites, setFavorites] = useLocalStorage<string[]>('json-tools-favorites', []);
  const [recentTools, setRecentTools] = useLocalStorage<string[]>('json-tools-recent', []);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  // Tool definitions
  const tools: ToolInfo[] = [
    {
      id: 'json-formatter',
      name: 'JSON Formatter',
      description: 'Format and beautify JSON with customizable indentation',
      category: 'Formatting',
      component: JsonFormatter,
      icon: () => <span className="text-sm">{}{}</span>,
      tags: ['format', 'beautify', 'indent', 'pretty']
    },
    {
      id: 'json-validator',
      name: 'JSON Validator',
      description: 'Validate JSON syntax and identify errors',
      category: 'Validation',
      component: JsonValidator,
      icon: () => <span className="text-sm">✓</span>,
      tags: ['validate', 'syntax', 'error', 'check']
    },
    {
      id: 'json-parser',
      name: 'JSON Parser',
      description: 'Parse JSON and explore data structure',
      category: 'Parsing',
      component: JsonParser,
      icon: () => <span className="text-sm">[]</span>,
      tags: ['parse', 'structure', 'explore', 'analyze']
    },
    {
      id: 'json-minifier',
      name: 'JSON Minifier',
      description: 'Compress JSON by removing whitespace and comments',
      category: 'Optimization',
      component: JsonMinifier,
      icon: () => <span className="text-sm">-</span>,
      tags: ['minify', 'compress', 'optimize', 'size']
    },
    {
      id: 'json-pretty-printer',
      name: 'JSON Pretty Printer',
      description: 'Enhanced formatting with syntax highlighting',
      category: 'Formatting',
      component: JsonPrettyPrinter,
      icon: () => <span className="text-sm">🎨</span>,
      tags: ['pretty', 'highlight', 'format', 'beautify']
    },
    {
      id: 'json-to-xml',
      name: 'JSON to XML Converter',
      description: 'Convert JSON data to XML format',
      category: 'Conversion',
      component: JsonToXmlConverter,
      icon: () => <span className="text-sm">⇄</span>,
      tags: ['convert', 'xml', 'transform', 'format']
    },
    {
      id: 'json-to-yaml',
      name: 'JSON to YAML Converter',
      description: 'Convert JSON data to YAML format',
      category: 'Conversion',
      component: JsonToYamlConverter,
      icon: () => <span className="text-sm">⇄</span>,
      tags: ['convert', 'yaml', 'transform', 'format']
    },
    {
      id: 'json-to-html',
      name: 'JSON to HTML Converter',
      description: 'Convert JSON data to HTML tables, lists, or cards',
      category: 'Conversion',
      component: JsonToHtmlConverter,
      icon: () => <span className="text-sm">🌐</span>,
      tags: ['convert', 'html', 'table', 'web']
    },
    {
      id: 'json-to-markdown',
      name: 'JSON to Markdown Converter',
      description: 'Convert JSON data to Markdown format',
      category: 'Conversion',
      component: JsonToMarkdownConverter,
      icon: () => <span className="text-sm">📝</span>,
      tags: ['convert', 'markdown', 'documentation', 'format']
    },
    {
      id: 'json-to-excel',
      name: 'JSON to Excel Converter',
      description: 'Convert JSON data to Excel-compatible CSV',
      category: 'Conversion',
      component: JsonToExcelConverter,
      icon: () => <span className="text-sm">📊</span>,
      tags: ['convert', 'excel', 'csv', 'spreadsheet']
    },
    {
      id: 'json-to-sql',
      name: 'JSON to SQL Query Builder',
      description: 'Generate SQL queries from JSON data',
      category: 'Database',
      component: JsonToSqlQueryBuilder,
      icon: () => <span className="text-sm">🗄️</span>,
      tags: ['sql', 'query', 'database', 'builder']
    },
    {
      id: 'json-to-csv',
      name: 'JSON to CSV Converter',
      description: 'Convert JSON data to CSV format with options',
      category: 'Conversion',
      component: JsonToCsvConverter,
      icon: () => <span className="text-sm">📋</span>,
      tags: ['convert', 'csv', 'spreadsheet', 'data']
    },
    {
      id: 'json-schema-validator',
      name: 'JSON Schema Validator',
      description: 'Validate JSON against JSON Schema',
      category: 'Validation',
      component: JsonSchemaValidator,
      icon: () => <span className="text-sm">📋</span>,
      tags: ['schema', 'validate', 'structure', 'rules']
    },
    {
      id: 'json-diff',
      name: 'JSON Diff Tool',
      description: 'Compare two JSON objects and highlight differences',
      category: 'Comparison',
      component: JsonDiffTool,
      icon: () => <span className="text-sm">🔍</span>,
      tags: ['diff', 'compare', 'difference', 'compare']
    },
    {
      id: 'json-path-evaluator',
      name: 'JSON Path Evaluator',
      description: 'Evaluate JSONPath expressions on JSON data',
      category: 'Querying',
      component: JsonPathEvaluator,
      icon: () => <span className="text-sm">📍</span>,
      tags: ['jsonpath', 'query', 'extract', 'search']
    },
    {
      id: 'json-merger',
      name: 'JSON Merger',
      description: 'Merge multiple JSON objects with conflict resolution',
      category: 'Manipulation',
      component: JsonMerger,
      icon: () => <span className="text-sm">🔗</span>,
      tags: ['merge', 'combine', 'join', 'unify']
    },
    {
      id: 'json-splitter',
      name: 'JSON Splitter',
      description: 'Split large JSON arrays into smaller chunks',
      category: 'Manipulation',
      component: JsonSplitter,
      icon: () => <span className="text-sm">✂️</span>,
      tags: ['split', 'chunk', 'divide', 'partition']
    },
    {
      id: 'json-flattener',
      name: 'JSON Flattener',
      description: 'Flatten nested JSON objects into flat structure',
      category: 'Manipulation',
      component: JsonFlattener,
      icon: () => <span className="text-sm">↔️</span>,
      tags: ['flatten', 'nested', 'structure', 'transform']
    },
    {
      id: 'json-unflattener',
      name: 'JSON Unflattener',
      description: 'Convert flat JSON back to nested structure',
      category: 'Manipulation',
      component: JsonUnflattener,
      icon: () => <span className="text-sm">↕️</span>,
      tags: ['unflatten', 'nested', 'structure', 'restore']
    },
    {
      id: 'json-array-tools',
      name: 'JSON Array Tools',
      description: 'Tools for working with JSON arrays',
      category: 'Arrays',
      component: JsonArrayTools,
      icon: () => <span className="text-sm">[]</span>,
      tags: ['array', 'sort', 'filter', 'manipulate']
    },
    {
      id: 'json-object-tools',
      name: 'JSON Object Tools',
      description: 'Tools for working with JSON objects',
      category: 'Objects',
      component: JsonObjectTools,
      icon: () => <span className="text-sm">{}{}</span>,
      tags: ['object', 'keys', 'values', 'manipulate']
    },
    {
      id: 'json-string-tools',
      name: 'JSON String Tools',
      description: 'Tools for working with JSON strings',
      category: 'Strings',
      component: JsonStringTools,
      icon: () => <span className="text-sm">🔤</span>,
      tags: ['string', 'escape', 'unescape', 'manipulate']
    },
    {
      id: 'json-number-tools',
      name: 'JSON Number Tools',
      description: 'Tools for working with JSON numbers',
      category: 'Numbers',
      component: JsonNumberTools,
      icon: () => <span className="text-sm">🔢</span>,
      tags: ['number', 'format', 'round', 'calculate']
    },
    {
      id: 'json-boolean-tools',
      name: 'JSON Boolean Tools',
      description: 'Tools for working with JSON booleans',
      category: 'Booleans',
      component: JsonBooleanTools,
      icon: () => <span className="text-sm">✅</span>,
      tags: ['boolean', 'true', 'false', 'toggle']
    },
    {
      id: 'json-null-tools',
      name: 'JSON Null Tools',
      description: 'Tools for working with JSON null values',
      category: 'Nulls',
      component: JsonNullTools,
      icon: () => <span className="text-sm">∅</span>,
      tags: ['null', 'empty', 'remove', 'replace']
    },
    {
      id: 'json-date-tools',
      name: 'JSON Date Tools',
      description: 'Tools for working with JSON date values',
      category: 'Dates',
      component: JsonDateTools,
      icon: () => <span className="text-sm">📅</span>,
      tags: ['date', 'time', 'format', 'convert']
    },
    {
      id: 'json-reader',
      name: 'JSON Reader',
      description: 'Read and analyze JSON structure with validation',
      category: 'Reading',
      component: JsonReader,
      icon: () => <span className="text-sm">📖</span>,
      tags: ['read', 'analyze', 'structure', 'validate']
    },
    {
      id: 'json-editor',
      name: 'JSON Editor',
      description: 'Interactive JSON editing with tree and code views',
      category: 'Editing',
      component: JsonEditor,
      icon: () => <span className="text-sm">✏️</span>,
      tags: ['edit', 'tree', 'code', 'interactive']
    },
    {
      id: 'json-stringify',
      name: 'JSON Stringify Online',
      description: 'Convert JavaScript objects to JSON strings',
      category: 'Conversion',
      component: JsonStringify,
      icon: () => <span className="text-sm">🔄</span>,
      tags: ['stringify', 'convert', 'javascript', 'object']
    },
    {
      id: 'json-sorter',
      name: 'JSON Sorter',
      description: 'Sort JSON keys and array values with customizable options',
      category: 'Sorting',
      component: JsonSorter,
      icon: () => <span className="text-sm">🔀</span>,
      tags: ['sort', 'order', 'keys', 'arrays']
    },
    {
      id: 'json5-formatter',
      name: 'JSON5 Formatter',
      description: 'Format and beautify JSON5 documents with extended syntax',
      category: 'Formatting',
      component: Json5Formatter,
      icon: () => <span className="text-sm">📄</span>,
      tags: ['json5', 'format', 'beautify', 'comments']
    },
    {
      id: 'json5-validator',
      name: 'JSON5 Validator',
      description: 'Validate JSON5 documents with comprehensive error reporting',
      category: 'Validation',
      component: Json5Validator,
      icon: () => <span className="text-sm">✅</span>,
      tags: ['json5', 'validate', 'check', 'errors']
    }
  ];

  // Get unique categories
  const categories = ['all', ...new Set(tools.map(tool => tool.category))];

  // Filter tools based on search and category
  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Toggle favorite
  const toggleFavorite = useCallback((toolId: string) => {
    try {
      setFavorites(prev => 
        prev.includes(toolId) 
          ? prev.filter(id => id !== toolId)
          : [...prev, toolId]
      );
    } catch (error) {
      reportError(error as Error, 'JsonToolsCategory.toggleFavorite');
    }
  }, [setFavorites, reportError]);

  // Mark tool as recently used
  const markRecent = useCallback((toolId: string) => {
    try {
      setRecentTools(prev => {
        const newRecent = [toolId, ...prev.filter(id => id !== toolId)];
        return newRecent.slice(0, 10); // Keep only last 10
      });
    } catch (error) {
      reportError(error as Error, 'JsonToolsCategory.markRecent');
    }
  }, [setRecentTools, reportError]);

  // Open tool
  const openTool = useCallback((toolId: string) => {
    setActiveTool(toolId);
    markRecent(toolId);
  }, [markRecent]);

  // Close tool
  const closeTool = useCallback(() => {
    setActiveTool(null);
  }, []);

  // Get tool by ID
  const getToolById = useCallback((toolId: string) => {
    return tools.find(tool => tool.id === toolId);
  }, [tools]);

  const activeToolInfo = activeTool ? getToolById(activeTool) : null;
  const ActiveToolComponent = activeToolInfo?.component;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Tools</h1>
          <p className="text-sm text-muted-foreground">
            Comprehensive suite of tools for working with JSON data
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="gap-2"
          >
            {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid className="h-4 w-4" />}
            {viewMode === 'grid' ? 'List View' : 'Grid View'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={closeTool}
            disabled={!activeTool}
            className="gap-2"
          >
            <Settings className="h-4 w-4" />
            Back to Tools
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      {!activeTool && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Tool Discovery</span>
              <div className="flex gap-2">
                <Badge variant="outline">{tools.length} tools</Badge>
                <Badge variant="secondary">{favorites.length} favorites</Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search Bar */}
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="search-tools" className="sr-only">
                  Search tools
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="search-tools"
                    placeholder="Search tools by name, description, or tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              {/* Category Filter */}
              <div className="flex gap-2">
                {categories.map(category => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Button>
                ))}
              </div>
            </div>

            {/* Recent and Favorites */}
            {(recentTools.length > 0 || favorites.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentTools.length > 0 && (
                  <div>
                    <Label className="text-sm font-semibold mb-2 block">Recently Used</Label>
                    <div className="flex flex-wrap gap-2">
                      {recentTools.slice(0, 5).map(toolId => {
                        const tool = getToolById(toolId);
                        if (!tool) return null;
                        return (
                          <Button
                            key={toolId}
                            variant="outline"
                            size="sm"
                            onClick={() => openTool(toolId)}
                            className="text-xs"
                          >
                            {tool.name}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                {favorites.length > 0 && (
                  <div>
                    <Label className="text-sm font-semibold mb-2 block">Favorites</Label>
                    <div className="flex flex-wrap gap-2">
                      {favorites.map(toolId => {
                        const tool = getToolById(toolId);
                        if (!tool) return null;
                        return (
                          <Button
                            key={toolId}
                            variant="outline"
                            size="sm"
                            onClick={() => openTool(toolId)}
                            className="text-xs"
                          >
                            {tool.name}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tool Grid/List */}
      {!activeTool && (
        <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
          {filteredTools.map(tool => {
            const isFavorite = favorites.includes(tool.id);
            const isRecent = recentTools.includes(tool.id);
            
            return (
              <Card key={tool.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-muted rounded-lg">
                        <tool.icon />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{tool.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{tool.category}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {isFavorite && (
                        <Badge variant="secondary" className="text-xs">Favorite</Badge>
                      )}
                      {isRecent && (
                        <Badge variant="outline" className="text-xs">Recent</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{tool.description}</p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => openTool(tool.id)}
                      className="flex-1"
                    >
                      Open Tool
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleFavorite(tool.id)}
                    >
                      {isFavorite ? 'Remove Favorite' : 'Add Favorite'}
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {tool.tags.slice(0, 3).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {tool.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{tool.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
          
          {filteredTools.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">
                  No tools found matching your search criteria.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Active Tool */}
      {activeTool && ActiveToolComponent && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold">{activeToolInfo?.name}</h2>
              <p className="text-sm text-muted-foreground">{activeToolInfo?.description}</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline">{activeToolInfo?.category}</Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleFavorite(activeTool)}
              >
                {favorites.includes(activeTool) ? 'Remove Favorite' : 'Add Favorite'}
              </Button>
            </div>
          </div>
          <Card>
            <CardContent className="p-0">
              <ActiveToolComponent />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default JsonToolsCategory;