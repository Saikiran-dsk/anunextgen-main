import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Copy, 
  Download, 
  Upload, 
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  FileText,
  Database,
  Code,
  FileJson,
  Search,
  Filter,
  List,
  Table
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonParserProps {
  className?: string;
}

interface ParseResult {
  type: string;
  value: any;
  path: string;
  children?: ParseResult[];
}

const JsonParser: React.FC<JsonParserProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [viewMode, setViewMode] = useState<'tree' | 'list' | 'table'>('tree');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showPaths, setShowPaths] = useState<boolean>(true);
  const [showTypes, setShowTypes] = useState<boolean>(true);
  const [expandAll, setExpandAll] = useState<boolean>(false);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-parser-recent', []);
  const [settings, setSettings] = useLocalStorage('json-parser-settings', {
    viewMode: 'tree',
    showPaths: true,
    showTypes: true,
    expandAll: false
  });

  // Parse JSON function
  const parseJson = useCallback((jsonString: string): ParseResult | null => {
    if (!jsonString.trim()) return null;
    
    try {
      const parsed = JSON.parse(jsonString);
      return buildParseTree(parsed, '$');
    } catch (error) {
      reportError(error as Error, 'JsonParser.parseJson');
      return null;
    }
  }, [reportError]);

  // Build parse tree
  const buildParseTree = useCallback((value: any, path: string): ParseResult => {
    const type = Array.isArray(value) ? 'array' : typeof value;
    
    const result: ParseResult = {
      type,
      value,
      path
    };

    if (type === 'object' && value !== null) {
      const children: ParseResult[] = [];
      
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          children.push(buildParseTree(item, `${path}[${index}]`));
        });
      } else {
        Object.keys(value).forEach(key => {
          children.push(buildParseTree(value[key], `${path}.${key}`));
        });
      }
      
      result.children = children;
    }
    
    return result;
  }, []);

  // Filter results
  const filteredResults = useMemo(() => {
    if (!parseResult) return [];
    
    const results: ParseResult[] = [];
    
    const traverse = (node: ParseResult) => {
      // Apply filters
      const matchesSearch = !searchQuery || 
        node.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(node.value).toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = filterType === 'all' || node.type === filterType;
      
      if (matchesSearch && matchesType) {
        results.push(node);
      }
      
      if (node.children) {
        node.children.forEach(traverse);
      }
    };
    
    traverse(parseResult);
    return results;
  }, [parseResult, searchQuery, filterType]);

  // Process parsing
  const processParsing = useCallback(() => {
    if (!input.trim()) {
      setParseResult(null);
      return;
    }

    const result = parseJson(input);
    setParseResult(result);
    
    // Add to recent inputs
    if (!recentInputs.includes(input)) {
      const newRecentInputs = [input, ...recentInputs].slice(0, 10);
      setRecentInputs(newRecentInputs);
    }
    
    if (result) {
      toast({
        title: "JSON parsed successfully",
        description: "Your JSON has been parsed and analyzed.",
      });
    } else {
      toast({
        title: "JSON parsing failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, parseJson, recentInputs, setRecentInputs, toast]);

  // Copy parsed result
  const copyResult = useCallback(async () => {
    if (!parseResult) return;
    try {
      const resultText = JSON.stringify(parseResult, null, 2);
      await navigator.clipboard.writeText(resultText);
      toast({
        title: "Copied parse result",
        description: "Parse details have been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonParser.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy parse result.",
        variant: "destructive",
      });
    }
  }, [parseResult, toast, reportError]);

  // Download parse report
  const downloadReport = useCallback(() => {
    if (!parseResult) return;
    try {
      const report = {
        timestamp: new Date().toISOString(),
        input: input,
        result: parseResult,
        filteredCount: filteredResults.length
      };
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `json-parse-report-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Parse report downloaded",
        description: "Your parse report is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonParser.downloadReport');
      toast({
        title: "Download failed",
        description: "Unable to download parse report.",
        variant: "destructive",
      });
    }
  }, [parseResult, input, filteredResults, toast, reportError]);

  // Upload JSON file
  const uploadJson = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInput(content);
      setTimeout(() => processParsing(), 100);
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [processParsing]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setParseResult(null);
    setSearchQuery('');
    setFilterType('all');
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processParsing(), 100);
  }, [processParsing]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'viewMode':
        setViewMode(value);
        break;
      case 'showPaths':
        setShowPaths(value);
        break;
      case 'showTypes':
        setShowTypes(value);
        break;
      case 'expandAll':
        setExpandAll(value);
        break;
    }
  }, [setSettings]);

  // Initialize settings
  React.useEffect(() => {
    setViewMode(settings.viewMode || 'tree');
    setShowPaths(settings.showPaths !== false);
    setShowTypes(settings.showTypes !== false);
    setExpandAll(settings.expandAll || false);
  }, [settings]);

  // Auto-parse on input change (debounced)
  React.useEffect(() => {
    if (!input.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processParsing();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, processParsing]);

  const hasParseResult = parseResult !== null;

  // Render tree view
  const renderTree = useCallback((node: ParseResult, depth: number = 0, isExpanded: boolean = true) => {
    const [expanded, setExpanded] = React.useState(expandAll);
    
    const shouldShowChildren = expanded && node.children && node.children.length > 0;
    
    return (
      <div key={node.path} className="space-y-1">
        <div 
          className={`flex items-center gap-2 p-2 rounded ${
            searchQuery && (node.path.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           String(node.value).toLowerCase().includes(searchQuery.toLowerCase()))
              ? 'bg-blue-50 border border-blue-200'
              : 'hover:bg-gray-50'
          }`}
          style={{ paddingLeft: `${depth * 16}px` }}
        >
          {node.children && node.children.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpanded(!expanded)}
              className="h-6 w-6 p-0"
            >
              {expanded ? '▼' : '▶'}
            </Button>
          )}
          
          <span className="text-xs text-gray-500 font-mono">{node.path}</span>
          
          <Badge variant="outline" className="text-xs">
            {node.type}
          </Badge>
          
          <span className="flex-1 font-mono text-sm">
            {typeof node.value === 'string' && node.value.length > 50 
              ? `${node.value.substring(0, 50)}...`
              : String(node.value)
            }
          </span>
        </div>
        
        {shouldShowChildren && (
          <div className="ml-4 border-l-2 border-gray-200 pl-2">
            {node.children.map(child => renderTree(child, depth + 1, expanded))}
          </div>
        )}
      </div>
    );
  }, [searchQuery, expandAll]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Parser</h1>
          <p className="text-sm text-muted-foreground">
            Parse and analyze JSON structure with detailed tree view
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Parser</Badge>
        </div>
      </div>

      {/* Status Indicator */}
      {hasParseResult && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200">
          <CheckCircle className="h-4 w-4 text-blue-600" />
          <div className="flex-1">
            <span className="text-sm font-medium text-blue-700">
              JSON parsed successfully
            </span>
            <p className="text-xs text-blue-600 mt-1">
              Found {filteredResults.length} elements matching your criteria
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyResult}
              className="gap-2 text-xs"
            >
              <Copy className="h-3 w-3" />
              Copy Result
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadReport}
              className="gap-2 text-xs"
            >
              <Download className="h-3 w-3" />
              Download Report
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Input JSON</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearAll}
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Clear
                </Button>
                <Label htmlFor="upload-json-parser" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-parser"
                    type="file"
                    accept=".json,.txt"
                    onChange={uploadJson}
                    className="hidden"
                  />
                </Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your JSON here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
            />
            
            {/* Recent Inputs */}
            {recentInputs.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Recent Inputs</Label>
                <div className="flex flex-wrap gap-2">
                  {recentInputs.map((recentInput, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => loadRecentInput(recentInput)}
                      className="text-xs"
                    >
                      {recentInput.length > 30 ? `${recentInput.substring(0, 30)}...` : recentInput}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Filters Section */}
        <Card>
          <CardHeader>
            <CardTitle>Filters & Search</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="search-query">Search</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    id="search-query"
                    placeholder="Search by path or value..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchQuery('')}
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Clear
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filter-type">Filter by Type</Label>
              <div className="grid grid-cols-3 gap-2">
                {['all', 'string', 'number', 'boolean', 'object', 'array', 'null'].map(type => (
                  <Button
                    key={type}
                    variant={filterType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterType(type)}
                    className="text-xs"
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="show-paths"
                  checked={showPaths}
                  onCheckedChange={(checked) => updateSettings('showPaths', checked)}
                />
                <Label htmlFor="show-paths">Show Paths</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="show-types"
                  checked={showTypes}
                  onCheckedChange={(checked) => updateSettings('showTypes', checked)}
                />
                <Label htmlFor="show-types">Show Types</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="expand-all"
                  checked={expandAll}
                  onCheckedChange={(checked) => updateSettings('expandAll', checked)}
                />
                <Label htmlFor="expand-all">Expand All</Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Mode Selection */}
      {hasParseResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>View Mode</span>
              <div className="flex gap-2">
                {['tree', 'list', 'table'].map(mode => (
                  <Button
                    key={mode}
                    variant={viewMode === mode ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode(mode as any)}
                    className="gap-2 text-xs"
                  >
                    {mode === 'tree' && <List className="h-3 w-3" />}
                    {mode === 'list' && <List className="h-3 w-3" />}
                    {mode === 'table' && <Table className="h-3 w-3" />}
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Button>
                ))}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] w-full rounded-md border">
              <div className="p-4">
                {viewMode === 'tree' && parseResult && renderTree(parseResult)}
                
                {viewMode === 'list' && (
                  <div className="space-y-2">
                    {filteredResults.map((result, index) => (
                      <div key={index} className="flex items-center gap-4 p-2 bg-gray-50 rounded">
                        <span className="text-xs text-gray-500 font-mono w-48">{result.path}</span>
                        <Badge variant="outline" className="text-xs">{result.type}</Badge>
                        <span className="flex-1 font-mono text-sm">
                          {typeof result.value === 'string' && result.value.length > 100 
                            ? `${result.value.substring(0, 100)}...`
                            : String(result.value)
                          }
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                
                {viewMode === 'table' && (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-300">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-300 px-4 py-2 text-left">Path</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Type</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredResults.map((result, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="border border-gray-300 px-4 py-2 font-mono text-xs">{result.path}</td>
                            <td className="border border-gray-300 px-4 py-2">
                              <Badge variant="outline" className="text-xs">{result.type}</Badge>
                            </td>
                            <td className="border border-gray-300 px-4 py-2 font-mono text-sm">
                              {typeof result.value === 'string' && result.value.length > 150 
                                ? `${result.value.substring(0, 150)}...`
                                : String(result.value)
                              }
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                
                {filteredResults.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-8">
                    No elements found matching your search criteria
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Parsing Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="show-paths-setting"
              checked={showPaths}
              onCheckedChange={(checked) => updateSettings('showPaths', checked)}
            />
            <Label htmlFor="show-paths-setting">Show Paths</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-types-setting"
              checked={showTypes}
              onCheckedChange={(checked) => updateSettings('showTypes', checked)}
            />
            <Label htmlFor="show-types-setting">Show Types</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="expand-all-setting"
              checked={expandAll}
              onCheckedChange={(checked) => updateSettings('expandAll', checked)}
            />
            <Label htmlFor="expand-all-setting">Expand All</Label>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button
              onClick={() => {
                const complexJson = JSON.stringify({
                  users: Array.from({ length: 10 }, (_, i) => ({
                    id: i + 1,
                    name: `User ${i + 1}`,
                    email: `user${i + 1}@example.com`,
                    profile: {
                      bio: `This is user ${i + 1}'s bio`,
                      settings: {
                        theme: i % 3 === 0 ? 'dark' : i % 3 === 1 ? 'light' : 'system',
                        notifications: Math.random() > 0.5,
                        language: ['en', 'es', 'fr'][i % 3]
                      }
                    }
                  }))
                }, null, 2);
                setInput(complexJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Database className="h-4 w-4" />
              Load Complex JSON
            </Button>
            
            <Button
              onClick={() => {
                const nestedJson = JSON.stringify({
                  config: {
                    app: {
                      name: "MyApp",
                      version: "1.0.0",
                      features: {
                        darkMode: true,
                        notifications: {
                          email: true,
                          push: false,
                          sms: null
                        }
                      }
                    },
                    database: {
                      host: "localhost",
                      port: 5432,
                      ssl: true,
                      tables: ["users", "posts", "comments"]
                    }
                  }
                }, null, 2);
                setInput(nestedJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Code className="h-4 w-4" />
              Load Nested JSON
            </Button>

            <Button
              onClick={() => {
                const arrayJson = JSON.stringify([
                  { id: 1, name: "John", age: 30 },
                  { id: 2, name: "Jane", age: 25 },
                  { id: 3, name: "Bob", age: 35 }
                ], null, 2);
                setInput(arrayJson);
              }}
              variant="outline"
              className="w-full"
            >
              <List className="h-4 w-4" />
              Load Array JSON
            </Button>

            <Button
              onClick={() => {
                const mixedJson = JSON.stringify({
                  string: "Hello World",
                  number: 42,
                  boolean: true,
                  nullValue: null,
                  array: [1, 2, 3],
                  object: { nested: "value" }
                }, null, 2);
                setInput(mixedJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Filter className="h-4 w-4" />
              Load Mixed Types
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonParser;