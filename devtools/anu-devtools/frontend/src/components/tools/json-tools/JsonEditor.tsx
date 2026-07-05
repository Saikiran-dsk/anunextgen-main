import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Copy, 
  Download, 
  Upload, 
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  Plus,
  Trash2,
  Edit3,
  Move,
  Save,
  Undo,
  Redo,
  TreePine,
  Code
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonEditorProps {
  className?: string;
}

interface JsonNode {
  key: string;
  value: any;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  path: string;
  children?: JsonNode[];
}

interface EditAction {
  type: 'add' | 'edit' | 'delete' | 'move';
  path: string;
  oldValue: any;
  newValue: any;
  timestamp: number;
}

const JsonEditor: React.FC<JsonEditorProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [parsedData, setParsedData] = useState<any>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'tree' | 'code' | 'split'>('split');
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [editValue, setEditValue] = useState<string>('');
  const [editKey, setEditKey] = useState<string>('');
  const [history, setHistory] = useState<EditAction[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [autoValidate, setAutoValidate] = useState<boolean>(true);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
  
  // Local storage
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-editor-recent', []);

  // Validate JSON
  const validateJson = useCallback((jsonString: string): boolean => {
    if (!jsonString.trim()) return false;
    try {
      JSON.parse(jsonString);
      return true;
    } catch {
      return false;
    }
  }, []);

  // Process input
  const processInput = useCallback(() => {
    if (!input.trim()) {
      setIsValid(null);
      setError(null);
      setParsedData(null);
      return;
    }

    try {
      const parsed = JSON.parse(input);
      setIsValid(true);
      setError(null);
      setParsedData(parsed);
      
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Invalid JSON';
      setIsValid(false);
      setError(errorMessage);
      setParsedData(null);
    }
  }, [input, recentInputs, setRecentInputs]);

  // Auto-process on input change (debounced)
  useEffect(() => {
    if (!autoValidate || !input) return;
    
    const timeoutId = setTimeout(() => {
      processInput();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, autoValidate, processInput]);

  // Build tree structure from JSON
  const buildTree = useCallback((data: any, path: string = '', key: string = ''): JsonNode => {
    if (data === null) {
      return { key, value: null, type: 'null', path };
    }
    
    if (Array.isArray(data)) {
      return {
        key,
        value: data,
        type: 'array',
        path,
        children: data.map((item, index) => 
          buildTree(item, `${path}[${index}]`, `[${index}]`)
        )
      };
    }
    
    if (typeof data === 'object') {
      return {
        key,
        value: data,
        type: 'object',
        path,
        children: Object.keys(data).map(k => 
          buildTree(data[k], `${path}.${k}`, k)
        )
      };
    }
    
    return {
      key,
      value: data,
      type: typeof data as 'string' | 'number' | 'boolean',
      path
    };
  }, []);

  const treeStructure = useMemo(() => {
    if (!parsedData) return null;
    return buildTree(parsedData, '$', 'root');
  }, [parsedData, buildTree]);

  // Add to history
  const addToHistory = useCallback((action: EditAction) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(action);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  // Undo
  const undo = useCallback(() => {
    if (historyIndex < 0) return;
    
    const action = history[historyIndex];
    // Apply reverse action
    applyEdit(action.path, action.oldValue);
    setHistoryIndex(historyIndex - 1);
  }, [history, historyIndex]);

  // Redo
  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    
    const action = history[historyIndex + 1];
    applyEdit(action.path, action.newValue);
    setHistoryIndex(historyIndex + 1);
  }, [history, historyIndex]);

  // Apply edit at path
  const applyEdit = useCallback((path: string, newValue: any) => {
    if (!parsedData) return;
    
    const newData = JSON.parse(JSON.stringify(parsedData));
    const parts = path.replace(/^\$/, '').split(/\.|\[|\]/).filter(Boolean);
    
    if (parts.length === 0) {
      setParsedData(newValue);
      setInput(JSON.stringify(newValue, null, 2));
      return;
    }
    
    let current = newData;
    for (let i = 0; i < parts.length - 1; i++) {
      current = current[parts[i]];
    }
    
    const lastPart = parts[parts.length - 1];
    current[lastPart] = newValue;
    
    setParsedData(newData);
    setInput(JSON.stringify(newData, null, 2));
  }, [parsedData]);

  // Add node
  const addNode = useCallback((parentPath: string, key: string, value: any) => {
    if (!parsedData) return;
    
    const oldValue = JSON.parse(JSON.stringify(parsedData));
    const newData = JSON.parse(JSON.stringify(parsedData));
    const parts = parentPath.replace(/^\$/, '').split(/\.|\[|\]/).filter(Boolean);
    
    let current = newData;
    for (const part of parts) {
      current = current[part];
    }
    
    if (Array.isArray(current)) {
      current.push(value);
    } else if (typeof current === 'object' && current !== null) {
      current[key] = value;
    }
    
    const action: EditAction = {
      type: 'add',
      path: `${parentPath}.${key}`,
      oldValue,
      newValue: newData,
      timestamp: Date.now()
    };
    
    addToHistory(action);
    setParsedData(newData);
    setInput(JSON.stringify(newData, null, 2));
    
    toast({
      title: "Node added",
      description: `Added "${key}" to the JSON structure`,
    });
  }, [parsedData, addToHistory, toast]);

  // Edit node
  const editNode = useCallback((path: string, newValue: any) => {
    if (!parsedData) return;
    
    const oldValue = JSON.parse(JSON.stringify(parsedData));
    
    const action: EditAction = {
      type: 'edit',
      path,
      oldValue,
      newValue: null, // Will be set after apply
      timestamp: Date.now()
    };
    
    applyEdit(path, newValue);
    action.newValue = JSON.parse(input);
    addToHistory(action);
    
    toast({
      title: "Node edited",
      description: `Updated value at ${path}`,
    });
  }, [parsedData, applyEdit, addToHistory, input, toast]);

  // Delete node
  const deleteNode = useCallback((path: string) => {
    if (!parsedData) return;
    
    const oldValue = JSON.parse(JSON.stringify(parsedData));
    const newData = JSON.parse(JSON.stringify(parsedData));
    const parts = path.replace(/^\$/, '').split(/\.|\[|\]/).filter(Boolean);
    
    if (parts.length === 0) {
      toast({
        title: "Cannot delete root",
        description: "The root element cannot be deleted",
        variant: "destructive",
      });
      return;
    }
    
    let current = newData;
    for (let i = 0; i < parts.length - 1; i++) {
      current = current[parts[i]];
    }
    
    const lastPart = parts[parts.length - 1];
    
    if (Array.isArray(current)) {
      current.splice(parseInt(lastPart), 1);
    } else {
      delete current[lastPart];
    }
    
    const action: EditAction = {
      type: 'delete',
      path,
      oldValue,
      newValue: newData,
      timestamp: Date.now()
    };
    
    addToHistory(action);
    setParsedData(newData);
    setInput(JSON.stringify(newData, null, 2));
    
    toast({
      title: "Node deleted",
      description: `Deleted node at ${path}`,
    });
  }, [parsedData, addToHistory, toast]);

  // Toggle expand/collapse
  const toggleExpand = useCallback((path: string) => {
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

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!input) return;
    try {
      await navigator.clipboard.writeText(input);
      toast({
        title: "Copied to clipboard",
        description: "JSON content has been copied.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonEditor.copyToClipboard');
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
      link.download = `json-data-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: "Your JSON file is downloading.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonEditor.downloadJson');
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
      setTimeout(() => processInput(), 100);
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [processInput]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setIsValid(null);
    setError(null);
    setParsedData(null);
    setHistory([]);
    setHistoryIndex(-1);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processInput(), 100);
  }, [processInput]);

  // Render tree node
  const renderTreeNode = (node: JsonNode, level: number = 0): React.ReactNode => {
    const isExpanded = expandedPaths.has(node.path);
    const isSelected = selectedNode === node.path;
    const hasChildren = node.children && node.children.length > 0;
    
    const getValueDisplay = () => {
      switch (node.type) {
        case 'string':
          return <span className="text-green-600">"{node.value}"</span>;
        case 'number':
          return <span className="text-blue-600">{node.value}</span>;
        case 'boolean':
          return <span className="text-purple-600">{String(node.value)}</span>;
        case 'null':
          return <span className="text-gray-500">null</span>;
        case 'object':
          return <span className="text-gray-500">{'{'}...{')'} {node.children?.length || 0} keys</span>;
        case 'array':
          return <span className="text-gray-500">{'['}...{']'} {node.children?.length || 0} items</span>;
        default:
          return <span>{String(node.value)}</span>;
      }
    };

    return (
      <div key={node.path} className="select-none">
        <div
          className={`flex items-center py-1 px-2 rounded cursor-pointer hover:bg-muted ${
            isSelected ? 'bg-primary/10' : ''
          }`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => setSelectedNode(node.path)}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(node.path);
              }}
              className="mr-2 text-muted-foreground hover:text-foreground"
            >
              {isExpanded ? '▼' : '▶'}
            </button>
          ) : (
            <span className="w-4 mr-2" />
          )}
          
          {node.key && (
            <span className="text-purple-600 font-medium mr-2">{node.key}</span>
          )}
          
          <span className="text-gray-500 mr-2">:</span>
          
          {getValueDisplay()}
          
          <div className="ml-auto flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {node.type !== 'object' && node.type !== 'array' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditMode(true);
                  setEditValue(String(node.value));
                  setEditKey(node.key);
                  setSelectedNode(node.path);
                }}
                className="h-6 w-6 p-0"
              >
                <Edit3 className="h-3 w-3" />
              </Button>
            )}
            {node.type === 'object' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  const newKey = prompt('Enter new key name:');
                  if (newKey) {
                    const newValue = prompt('Enter value (JSON):');
                    if (newValue) {
                      try {
                        addNode(node.path, newKey, JSON.parse(newValue));
                      } catch {
                        addNode(node.path, newKey, newValue);
                      }
                    }
                  }
                }}
                className="h-6 w-6 p-0"
              >
                <Plus className="h-3 w-3" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                deleteNode(node.path);
              }}
              className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
        
        {hasChildren && isExpanded && (
          <div>
            {node.children?.map(child => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  // Save changes
  const saveChanges = useCallback(() => {
    if (!input) return;
    
    try {
      const parsed = JSON.parse(input);
      setParsedData(parsed);
      setIsValid(true);
      setError(null);
      
      toast({
        title: "Changes saved",
        description: "JSON has been validated and saved.",
      });
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Invalid JSON';
      setIsValid(false);
      setError(errorMessage);
      
      toast({
        title: "Invalid JSON",
        description: errorMessage,
        variant: "destructive",
      });
    }
  }, [input, toast]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Editor</h1>
          <p className="text-sm text-muted-foreground">
            Interactive JSON editing with tree and code views
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Editor</Badge>
        </div>
      </div>

      {/* Status & Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2">
          {isValid !== null && (
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${
              isValid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {isValid ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span className="text-sm font-medium">
                {isValid ? 'Valid JSON' : 'Invalid JSON'}
              </span>
            </div>
          )}
          
          <Button
            variant="outline"
            size="sm"
            onClick={undo}
            disabled={historyIndex < 0}
            className="gap-2"
          >
            <Undo className="h-4 w-4" />
            Undo
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="gap-2"
          >
            <Redo className="h-4 w-4" />
            Redo
          </Button>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'tree' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('tree')}
            className="gap-2"
          >
            <TreePine className="h-4 w-4" />
            Tree
          </Button>
          
          <Button
            variant={viewMode === 'code' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('code')}
            className="gap-2"
          >
            <Code className="h-4 w-4" />
            Code
          </Button>
          
          <Button
            variant={viewMode === 'split' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('split')}
            className="gap-2"
          >
            Split
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={saveChanges}
            className="gap-2"
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`grid gap-6 ${
        viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
      }`}>
        {/* Code Editor */}
        {(viewMode === 'code' || viewMode === 'split') && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Code Editor</span>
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
                  <Label htmlFor="upload-json" className="cursor-pointer">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Upload className="h-4 w-4" />
                      Upload
                    </Button>
                    <Input
                      id="upload-json"
                      type="file"
                      accept=".json,.txt"
                      onChange={uploadJson}
                      className="hidden"
                    />
                  </Label>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Paste or type your JSON here..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[400px] font-mono text-sm"
              />
              {error && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                  <AlertCircle className="h-4 w-4 inline mr-1" />
                  {error}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Tree View */}
        {(viewMode === 'tree' || viewMode === 'split') && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Tree View</span>
                <div className="flex gap-2">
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
              {treeStructure ? (
                <ScrollArea className="h-[400px] w-full rounded-md border p-4">
                  <div className="space-y-1">
                    {renderTreeNode(treeStructure)}
                  </div>
                </ScrollArea>
              ) : (
                <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                  <TreePine className="h-12 w-12 mb-2" />
                  <p>Enter JSON to see tree view</p>
                </div>
              )}
              
              {/* Edit Mode */}
              {editMode && selectedNode && (
                <div className="mt-4 p-4 bg-muted rounded">
                  <Label className="text-sm font-semibold">Edit Value</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      onClick={() => {
                        // Try to parse as JSON, otherwise use as string
                        let newValue: any = editValue;
                        try {
                          newValue = JSON.parse(editValue);
                        } catch {
                          // Keep as string
                        }
                        editNode(selectedNode, newValue);
                        setEditMode(false);
                        setEditValue('');
                      }}
                      size="sm"
                    >
                      Apply
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditMode(false);
                        setEditValue('');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Inputs */}
      {recentInputs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Inputs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {recentInputs.map((recentInput, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => loadRecentInput(recentInput)}
                  className="text-xs max-w-xs truncate"
                >
                  {recentInput.length > 50 ? `${recentInput.substring(0, 50)}...` : recentInput}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => {
                setInput(JSON.stringify({
                  name: "John Doe",
                  age: 30,
                  email: "john@example.com",
                  address: {
                    street: "123 Main St",
                    city: "Anytown",
                    country: "USA"
                  },
                  hobbies: ["reading", "coding", "gaming"]
                }, null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Sample Object
            </Button>
            
            <Button
              onClick={() => {
                setInput(JSON.stringify([
                  { id: 1, name: "Item 1", price: 9.99 },
                  { id: 2, name: "Item 2", price: 19.99 },
                  { id: 3, name: "Item 3", price: 29.99 }
                ], null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Sample Array
            </Button>

            <Button
              onClick={() => {
                setInput(JSON.stringify({
                  users: Array.from({ length: 50 }, (_, i) => ({
                    id: i + 1,
                    name: `User ${i + 1}`,
                    email: `user${i + 1}@example.com`,
                    active: Math.random() > 0.5
                  })),
                  metadata: {
                    total: 50,
                    page: 1,
                    perPage: 50
                  }
                }, null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Large Dataset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonEditor;