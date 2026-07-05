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
  Search,
  Filter,
  Minimize,
  Maximize,
  Folder,
  File,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonViewerProps {
  className?: string;
}

interface JsonNode {
  key: string;
  value: any;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  children?: JsonNode[];
  expanded?: boolean;
  path: string;
}

const JsonViewer: React.FC<JsonViewerProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [isValidJson, setIsValidJson] = useState<boolean | null>(null);
  const [treeData, setTreeData] = useState<JsonNode | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
  
  // Local storage for settings
  const [settings, setSettings] = useLocalStorage('json-viewer-settings', {
    showLineNumbers: true,
    defaultExpanded: false,
    showTypes: true
  });

  // Validation function
  const validateJson = useCallback((jsonString: string): boolean => {
    if (!jsonString.trim()) return false;
    try {
      JSON.parse(jsonString);
      return true;
    } catch (error) {
      return false;
    }
  }, []);

  // Parse JSON and create tree structure
  const parseJsonToTree = useCallback((jsonString: string): JsonNode | null => {
    if (!jsonString.trim()) return null;
    
    try {
      const parsed = JSON.parse(jsonString);
      const root: JsonNode = {
        key: 'root',
        value: parsed,
        type: getValueType(parsed),
        path: '',
        expanded: true
      };
      
      if (typeof parsed === 'object' && parsed !== null) {
        root.children = parseObjectToArray(parsed, '');
      }
      
      return root;
    } catch (error) {
      reportError(error as Error, 'JsonViewer.parseJsonToTree');
      return null;
    }
  }, [reportError]);

  // Get value type
  const getValueType = useCallback((value: any): JsonNode['type'] => {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'object') return 'object';
    if (typeof value === 'string') return 'string';
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    return 'string';
  }, []);

  // Parse object to array of nodes
  const parseObjectToArray = useCallback((obj: any, basePath: string): JsonNode[] => {
    if (Array.isArray(obj)) {
      return obj.map((item, index) => {
        const path = basePath ? `${basePath}[${index}]` : `[${index}]`;
        const node: JsonNode = {
          key: `[${index}]`,
          value: item,
          type: getValueType(item),
          path,
          expanded: false
        };
        
        if (typeof item === 'object' && item !== null) {
          node.children = parseObjectToArray(item, path);
        }
        
        return node;
      });
    } else if (typeof obj === 'object' && obj !== null) {
      return Object.entries(obj).map(([key, value]) => {
        const path = basePath ? `${basePath}.${key}` : key;
        const node: JsonNode = {
          key,
          value,
          type: getValueType(value),
          path,
          expanded: false
        };
        
        if (typeof value === 'object' && value !== null) {
          node.children = parseObjectToArray(value, path);
        }
        
        return node;
      });
    }
    return [];
  }, [getValueType]);

  // Filter nodes based on search term and type
  const filterNodes = useCallback((nodes: JsonNode[], searchTerm: string, filterType: string): JsonNode[] => {
    if (!searchTerm && filterType === 'all') return nodes;
    
    return nodes.map(node => {
      const matchesSearch = !searchTerm || 
        node.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (typeof node.value === 'string' && node.value.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesType = filterType === 'all' || node.type === filterType;
      const shouldShow = matchesSearch && matchesType;
      
      if (node.children) {
        const filteredChildren = filterNodes(node.children, searchTerm, filterType);
        return {
          ...node,
          children: filteredChildren,
          _show: shouldShow || filteredChildren.length > 0
        };
      }
      
      return {
        ...node,
        _show: shouldShow
      };
    }).filter(node => node._show);
  }, []);

  // Toggle node expansion
  const toggleNode = useCallback((path: string) => {
    setExpandedPaths(prev => {
      const newSet = new Set(prev);
      if (newSet.has(path)) {
        newSet.delete(path);
      } else {
        newSet.add(path);
      }
      return newSet;
    });
  }, []);

  // Process input
  const processInput = useCallback(() => {
    if (!input.trim()) {
      setTreeData(null);
      setIsValidJson(null);
      return;
    }

    const valid = validateJson(input);
    setIsValidJson(valid);

    if (valid) {
      const tree = parseJsonToTree(input);
      setTreeData(tree);
      
      // Add to recent inputs
      const recentInputs = JSON.parse(localStorage.getItem('json-viewer-recent') || '[]');
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        localStorage.setItem('json-viewer-recent', JSON.stringify(newRecentInputs));
      }
    } else {
      setTreeData(null);
    }
  }, [input, validateJson, parseJsonToTree]);

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!input) return;
    try {
      await navigator.clipboard.writeText(input);
      toast({
        title: "Copied to clipboard",
        description: "JSON has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonViewer.copyToClipboard');
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard. Please try again.",
        variant: "destructive",
      });
    }
  }, [input, toast, reportError]);

  // Download JSON
  const downloadJson = useCallback(() => {
    if (!input) return;
    try {
      const blob = new Blob([input], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `json-viewer-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: "Your JSON file is downloading.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonViewer.downloadJson');
      toast({
        title: "Download failed",
        description: "Unable to download file. Please try again.",
        variant: "destructive",
      });
    }
  }, [input, toast, reportError]);

  // Upload JSON file
  const uploadJson = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInput(content);
      // Auto-process on upload
      setTimeout(() => processInput(), 100);
    };
    reader.readAsText(file);
    
    // Clear the input for future uploads
    event.target.value = '';
  }, [processInput]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setTreeData(null);
    setIsValidJson(null);
    setExpandedPaths(new Set());
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processInput(), 100);
  }, [processInput]);

  // Expand all nodes
  const expandAll = useCallback(() => {
    if (!treeData) return;
    
    const allPaths = new Set<string>();
    const collectPaths = (node: JsonNode) => {
      if (node.children) {
        allPaths.add(node.path);
        node.children.forEach(collectPaths);
      }
    };
    
    collectPaths(treeData);
    setExpandedPaths(allPaths);
  }, [treeData]);

  // Collapse all nodes
  const collapseAll = useCallback(() => {
    setExpandedPaths(new Set());
  }, []);

  // Render tree node
  const renderTreeNode = useCallback((node: JsonNode, depth: number = 0): React.ReactNode => {
    const isExpanded = expandedPaths.has(node.path);
    const hasChildren = node.children && node.children.length > 0;
    const shouldShow = node._show !== false;

    if (!shouldShow) return null;

    return (
      <div key={node.path} className="ml-4">
        <div className="flex items-center gap-2 py-1 hover:bg-muted/50 rounded px-2">
          {hasChildren && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleNode(node.path)}
              className="p-0 h-auto"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          )}
          {!hasChildren && <div className="w-6" />}
          
          <span className="text-sm font-medium text-muted-foreground">
            {node.key}
          </span>
          
          <span className="text-xs text-muted-foreground mx-2">:</span>
          
          {hasChildren ? (
            <span className="text-sm text-muted-foreground">
              {node.type === 'array' ? `[${node.children.length}]` : `{${node.children.length}}`}
            </span>
          ) : (
            <span className={`text-sm ${
              node.type === 'string' ? 'text-green-600' :
              node.type === 'number' ? 'text-blue-600' :
              node.type === 'boolean' ? 'text-purple-600' :
              node.type === 'null' ? 'text-gray-500' : 'text-foreground'
            }`}>
              {node.type === 'string' ? `"${node.value}"` : 
               node.type === 'null' ? 'null' :
               String(node.value)}
            </span>
          )}
          
          {settings.showTypes && (
            <Badge variant="secondary" className="ml-2 text-xs">
              {node.type}
            </Badge>
          )}
        </div>
        
        {hasChildren && isExpanded && (
          <div>
            {node.children.map(child => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  }, [expandedPaths, toggleNode, settings.showTypes]);

  // Initialize settings
  React.useEffect(() => {
    setShowLineNumbers(settings.showLineNumbers !== false);
  }, [settings]);

  // Auto-process on input change (debounced)
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (input) {
        processInput();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, processInput]);

  // Filtered tree data
  const filteredTreeData = useMemo(() => {
    if (!treeData || !treeData.children) return treeData;
    
    const filteredChildren = filterNodes(treeData.children, searchTerm, filterType);
    return {
      ...treeData,
      children: filteredChildren
    };
  }, [treeData, searchTerm, filterType, filterNodes]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Viewer</h1>
          <p className="text-sm text-muted-foreground">
            Interactive tree view of JSON structure with search and filtering
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Viewer</Badge>
        </div>
      </div>

      {/* Status Indicator */}
      {isValidJson !== null && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${
          isValidJson ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {isValidJson ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span className={`text-sm ${
            isValidJson ? 'text-green-700' : 'text-red-700'
          }`}>
            {isValidJson ? 'Valid JSON' : 'Invalid JSON - Please check your input'}
          </span>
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
                <Label htmlFor="upload-json-viewer" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload
                  </Button>
                  <Input
                    id="upload-json-viewer"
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
              className="min-h-[300px] font-mono text-sm"
            />
            
            {/* Recent Inputs */}
            {(() => {
              const recentInputs = JSON.parse(localStorage.getItem('json-viewer-recent') || '[]');
              return recentInputs.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Recent Inputs</Label>
                  <div className="flex flex-wrap gap-2">
                    {recentInputs.map((recentInput: string, index: number) => (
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
              );
            })()}
          </CardContent>
        </Card>

        {/* Tree View Section */}
        <Card className={isFullscreen ? "fixed inset-4 z-50" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON Tree View</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="gap-2"
                >
                  {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                  {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  disabled={!input}
                  className="gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadJson}
                  disabled={!input}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Search and Filter */}
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search keys and values..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="p-2 border rounded-md bg-background text-foreground"
                >
                  <option value="all">All Types</option>
                  <option value="object">Objects</option>
                  <option value="array">Arrays</option>
                  <option value="string">Strings</option>
                  <option value="number">Numbers</option>
                  <option value="boolean">Booleans</option>
                  <option value="null">Null</option>
                </select>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={expandAll}
                    disabled={!treeData}
                  >
                    Expand All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={collapseAll}
                    disabled={!treeData}
                  >
                    Collapse All
                  </Button>
                </div>
              </div>

              {/* Tree View */}
              <ScrollArea className="h-[300px] w-full rounded-md border">
                <div className="p-4">
                  {treeData ? (
                    treeData.children ? (
                      treeData.children.map(child => renderTreeNode(child))
                    ) : (
                      <div className="text-sm text-muted-foreground">
                        No data to display
                      </div>
                    )
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      Enter valid JSON to view the tree structure
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Viewer Settings</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="show-line-numbers-viewer"
              checked={showLineNumbers}
              onCheckedChange={(checked) => setSettings(prev => ({ ...prev, showLineNumbers: checked }))}
            />
            <Label htmlFor="show-line-numbers-viewer">Show Line Numbers</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-types"
              checked={settings.showTypes}
              onCheckedChange={(checked) => setSettings(prev => ({ ...prev, showTypes: checked }))}
            />
            <Label htmlFor="show-types">Show Data Types</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="default-expanded"
              checked={settings.defaultExpanded}
              onCheckedChange={(checked) => setSettings(prev => ({ ...prev, defaultExpanded: checked }))}
            />
            <Label htmlFor="default-expanded">Default Expanded</Label>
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
                const sampleJson = JSON.stringify({
                  name: "John Doe",
                  age: 30,
                  email: "john@example.com",
                  address: {
                    street: "123 Main St",
                    city: "Anytown",
                    country: "USA"
                  },
                  hobbies: ["reading", "coding", "gaming"],
                  metadata: {
                    createdAt: "2024-01-01T00:00:00Z",
                    lastLogin: "2024-01-15T10:30:00Z",
                    preferences: {
                      theme: "dark",
                      notifications: true,
                      language: "en"
                    }
                  }
                }, null, 2);
                setInput(sampleJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Sample JSON
            </Button>
            
            <Button
              onClick={() => {
                const nestedJson = JSON.stringify({
                  users: Array.from({ length: 20 }, (_, i) => ({
                    id: i + 1,
                    name: `User ${i + 1}`,
                    email: `user${i + 1}@example.com`,
                    profile: {
                      bio: `This is user ${i + 1}'s bio with detailed information.`,
                      settings: {
                        theme: i % 3 === 0 ? 'dark' : i % 3 === 1 ? 'light' : 'system',
                        notifications: true,
                        language: 'en',
                        timezone: 'UTC'
                      },
                      preferences: {
                        dashboard: {
                          layout: 'grid',
                          widgets: ['analytics', 'notifications', 'tasks'],
                          refreshRate: 30
                        }
                      }
                    }
                  }))
                }, null, 2);
                setInput(nestedJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Nested JSON
            </Button>

            <Button
              onClick={() => {
                const arrayJson = JSON.stringify({
                  items: [
                    { id: 1, name: "Item 1", category: "A", price: 10.99, tags: ["tag1", "tag2"] },
                    { id: 2, name: "Item 2", category: "B", price: 20.99, tags: ["tag3"] },
                    { id: 3, name: "Item 3", category: "A", price: 15.99, tags: ["tag1", "tag4", "tag5"] },
                    { id: 4, name: "Item 4", category: "C", price: 25.99, tags: [] }
                  ],
                  metadata: {
                    total: 4,
                    categories: ["A", "B", "C"],
                    currency: "USD",
                    filters: {
                      priceRange: { min: 10, max: 30 },
                      categories: ["A", "B", "C"]
                    }
                  }
                }, null, 2);
                setInput(arrayJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Array JSON
            </Button>

            <Button
              onClick={() => {
                const complexJson = JSON.stringify({
                  application: {
                    config: {
                      database: {
                        host: "localhost",
                        port: 5432,
                        name: "myapp",
                        credentials: {
                          username: "admin",
                          password: "secret123"
                        }
                      },
                      api: {
                        baseUrl: "https://api.example.com",
                        timeout: 5000,
                        retries: 3,
                        endpoints: {
                          users: "/api/users",
                          posts: "/api/posts",
                          comments: "/api/comments"
                        }
                      },
                      features: {
                        authentication: true,
                        caching: true,
                        logging: {
                          level: "info",
                          file: "logs/app.log",
                          maxSize: "10MB"
                        }
                      }
                    },
                    state: {
                      user: {
                        id: 123,
                        name: "John Doe",
                        roles: ["admin", "user"],
                        permissions: {
                          read: true,
                          write: true,
                          delete: false
                        }
                      },
                      session: {
                        token: "eyJhbGciOiJIUzI1NiIs...",
                        expiresAt: "2024-01-16T10:30:00Z",
                        refreshToken: "refresh_token_123"
                      }
                    }
                  }
                }, null, 2);
                setInput(complexJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Complex JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonViewer;