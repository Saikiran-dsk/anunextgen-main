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
  Target,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonPathTesterProps {
  className?: string;
}

interface JsonPathResult {
  path: string;
  value: any;
  type: string;
  isArray: boolean;
  length?: number;
}

interface TestResult {
  query: string;
  results: JsonPathResult[];
  error?: string;
  executionTime: number;
}

const JsonPathTester: React.FC<JsonPathTesterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [results, setResults] = useState<TestResult[]>([]);
  const [currentResult, setCurrentResult] = useState<TestResult | null>(null);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [autoExecute, setAutoExecute] = useState<boolean>(true);
  const [showPaths, setShowPaths] = useState<boolean>(true);
  const [showTypes, setShowTypes] = useState<boolean>(true);
  const [showValues, setShowValues] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-path-recent', []);
  const [recentQueries, setRecentQueries] = useLocalStorage<string[]>('json-path-queries', []);
  const [settings, setSettings] = useLocalStorage('json-path-settings', {
    showAdvanced: false,
    autoExecute: true,
    showPaths: true,
    showTypes: true,
    showValues: true
  });

  // Simple JSON Path evaluation
  const evaluateJsonPath = useCallback((jsonString: string, path: string): JsonPathResult[] => {
    if (!jsonString.trim() || !path.trim()) {
      return [];
    }
    
    try {
      const data = JSON.parse(jsonString);
      const results: JsonPathResult[] = [];
      
      // Simple path evaluation logic
      const evaluatePath = (obj: any, pathSegments: string[], currentPath = '$'): JsonPathResult[] => {
        if (pathSegments.length === 0) {
          return [{
            path: currentPath,
            value: obj,
            type: Array.isArray(obj) ? 'array' : typeof obj,
            isArray: Array.isArray(obj),
            length: Array.isArray(obj) ? obj.length : undefined
          }];
        }
        
        const segment = pathSegments[0];
        const remainingSegments = pathSegments.slice(1);
        const newResults: JsonPathResult[] = [];
        
        if (segment === '*') {
          // Wildcard - match all properties
          if (Array.isArray(obj)) {
            obj.forEach((item, index) => {
              newResults.push(...evaluatePath(item, remainingSegments, `${currentPath}[${index}]`));
            });
          } else if (typeof obj === 'object' && obj !== null) {
            Object.keys(obj).forEach(key => {
              newResults.push(...evaluatePath(obj[key], remainingSegments, `${currentPath}.${key}`));
            });
          }
        } else if (segment.startsWith('[') && segment.endsWith(']')) {
          // Array index or filter
          const indexStr = segment.slice(1, -1);
          
          if (indexStr === '*') {
            // All array elements
            if (Array.isArray(obj)) {
              obj.forEach((item, index) => {
                newResults.push(...evaluatePath(item, remainingSegments, `${currentPath}[${index}]`));
              });
            }
          } else if (!isNaN(parseInt(indexStr))) {
            // Specific index
            const index = parseInt(indexStr);
            if (Array.isArray(obj) && obj[index] !== undefined) {
              newResults.push(...evaluatePath(obj[index], remainingSegments, `${currentPath}[${index}]`));
            }
          } else if (indexStr.includes('@.')) {
            // Filter expression
            const filterProp = indexStr.replace('@.', '').replace(/['"]/g, '');
            if (Array.isArray(obj)) {
              obj.forEach((item, index) => {
                if (item && item[filterProp] !== undefined) {
                  newResults.push(...evaluatePath(item, remainingSegments, `${currentPath}[${index}]`));
                }
              });
            }
          }
        } else {
          // Property access
          if (typeof obj === 'object' && obj !== null && obj[segment] !== undefined) {
            newResults.push(...evaluatePath(obj[segment], remainingSegments, `${currentPath}.${segment}`));
          }
        }
        
        return newResults;
      };
      
      // Parse path
      const cleanPath = path.replace(/^\$\.?/, '');
      const segments = cleanPath.split(/[.\[\]]/).filter(s => s.length > 0);
      
      const pathResults = evaluatePath(data, segments);
      
      // Remove duplicates and sort
      const uniqueResults = Array.from(new Map(pathResults.map(result => [result.path, result])).values());
      
      return uniqueResults.sort((a, b) => a.path.localeCompare(b.path));
    } catch (error) {
      reportError(error as Error, 'JsonPathTester.evaluateJsonPath');
      return [];
    }
  }, [reportError]);

  // Process query
  const processQuery = useCallback(() => {
    if (!input.trim() || !query.trim()) {
      setCurrentResult(null);
      return;
    }

    const startTime = performance.now();
    const pathResults = evaluateJsonPath(input, query);
    const endTime = performance.now();
    
    const result: TestResult = {
      query,
      results: pathResults,
      executionTime: endTime - startTime
    };
    
    setCurrentResult(result);
    
    // Add to recent queries
    if (!recentQueries.includes(query)) {
      const newRecentQueries = [query, ...recentQueries].slice(0, 10);
      setRecentQueries(newRecentQueries);
    }
    
    // Add to recent inputs
    if (!recentInputs.includes(input)) {
      const newRecentInputs = [input, ...recentInputs].slice(0, 10);
      setRecentInputs(newRecentInputs);
    }
    
    if (pathResults.length > 0) {
      toast({
        title: "JSON Path query executed",
        description: `Found ${pathResults.length} results in ${result.executionTime.toFixed(2)}ms.`,
      });
    } else {
      toast({
        title: "No results found",
        description: "The JSON Path query returned no matches.",
        variant: "destructive",
      });
    }
  }, [input, query, evaluateJsonPath, recentQueries, setRecentQueries, recentInputs, setRecentInputs, toast]);

  // Copy results
  const copyResults = useCallback(async () => {
    if (!currentResult || currentResult.results.length === 0) return;
    try {
      const resultText = JSON.stringify(currentResult.results, null, 2);
      await navigator.clipboard.writeText(resultText);
      toast({
        title: "Copied results",
        description: "Query results have been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonPathTester.copyResults');
      toast({
        title: "Copy failed",
        description: "Unable to copy results.",
        variant: "destructive",
      });
    }
  }, [currentResult, toast, reportError]);

  // Download results
  const downloadResults = useCallback(() => {
    if (!currentResult) return;
    try {
      const report = {
        timestamp: new Date().toISOString(),
        query: currentResult.query,
        executionTime: currentResult.executionTime,
        results: currentResult.results
      };
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `json-path-results-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Results downloaded",
        description: "Your JSON Path results are ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonPathTester.downloadResults');
      toast({
        title: "Download failed",
        description: "Unable to download results.",
        variant: "destructive",
      });
    }
  }, [currentResult, toast, reportError]);

  // Upload JSON file
  const uploadJson = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInput(content);
      if (autoExecute && query.trim()) {
        setTimeout(() => processQuery(), 100);
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [autoExecute, query, processQuery]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setQuery('');
    setCurrentResult(null);
    setResults([]);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    if (autoExecute && query.trim()) {
      setTimeout(() => processQuery(), 100);
    }
  }, [autoExecute, query, processQuery]);

  // Load recent query
  const loadRecentQuery = useCallback((recentQuery: string) => {
    setQuery(recentQuery);
    if (autoExecute && input.trim()) {
      setTimeout(() => processQuery(), 100);
    }
  }, [autoExecute, input, processQuery]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'showAdvanced':
        setShowAdvanced(value);
        break;
      case 'autoExecute':
        setAutoExecute(value);
        break;
      case 'showPaths':
        setShowPaths(value);
        break;
      case 'showTypes':
        setShowTypes(value);
        break;
      case 'showValues':
        setShowValues(value);
        break;
    }
    
    // Re-execute if we have both inputs
    if (input.trim() && query.trim() && value) {
      setTimeout(() => processQuery(), 100);
    }
  }, [setSettings, input, query, processQuery]);

  // Initialize settings
  React.useEffect(() => {
    setShowAdvanced(settings.showAdvanced || false);
    setAutoExecute(settings.autoExecute !== false);
    setShowPaths(settings.showPaths !== false);
    setShowTypes(settings.showTypes !== false);
    setShowValues(settings.showValues !== false);
  }, [settings]);

  // Auto-execute on query change (debounced)
  React.useEffect(() => {
    if (!autoExecute || !input.trim() || !query.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processQuery();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, query, autoExecute, processQuery]);

  const hasResults = currentResult && currentResult.results.length > 0;
  const hasError = currentResult && currentResult.error;

  // Common JSON Path examples
  const commonPaths = useMemo(() => [
    '$',                    // Root
    '$.*',                  // All root properties
    '$.name',              // Specific property
    '$.users[*]',          // All users
    '$.users[0]',          // First user
    '$.users[*].name',     // All user names
    '$.users[?(@.age > 25)]', // Users older than 25
    '$.data.items[*].price', // All item prices
    '$..name',             // All properties named 'name'
    '$.metadata.*'         // All metadata properties
  ], []);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Path Tester</h1>
          <p className="text-sm text-muted-foreground">
            Test and validate JSON Path expressions with real-time results
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Tester</Badge>
        </div>
      </div>

      {/* Status Indicator */}
      {currentResult && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${
          hasResults 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-yellow-50 border border-yellow-200'
        }`}>
          <Target className="h-4 w-4 text-green-600" />
          <div className="flex-1">
            <span className={`text-sm font-medium ${
              hasResults ? 'text-green-700' : 'text-yellow-700'
            }`}>
              Query: {currentResult.query}
            </span>
            <p className="text-xs text-muted-foreground mt-1">
              {hasResults ? `${currentResult.results.length} results` : 'No results found'}
              {currentResult.executionTime > 0 && ` • ${currentResult.executionTime.toFixed(2)}ms`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyResults}
              disabled={!hasResults}
              className="gap-2 text-xs"
            >
              <Copy className="h-3 w-3" />
              Copy Results
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadResults}
              className="gap-2 text-xs"
            >
              <Download className="h-3 w-3" />
              Download Results
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON Data</span>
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
                <Label htmlFor="upload-json-path" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-path"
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

        {/* Query Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON Path Query</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuery('')}
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Clear
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="json-path-query" className="text-xs font-semibold mb-1 block">Query</Label>
                <div className="flex gap-2">
                  <Input
                    id="json-path-query"
                    placeholder="Enter JSON Path expression (e.g., $.users[*].name)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="flex-1 font-mono text-sm"
                  />
                  <Button
                    onClick={processQuery}
                    disabled={!input.trim() || !query.trim()}
                    className="gap-2"
                  >
                    <Zap className="h-4 w-4" />
                    Execute
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Recent Queries */}
            {recentQueries.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Recent Queries</Label>
                <div className="flex flex-wrap gap-2">
                  {recentQueries.map((recentQuery, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => loadRecentQuery(recentQuery)}
                      className="text-xs font-mono"
                    >
                      {recentQuery.length > 40 ? `${recentQuery.substring(0, 40)}...` : recentQuery}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Common Paths */}
      <Card>
        <CardHeader>
          <CardTitle>Common JSON Path Expressions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {commonPaths.map((path, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => {
                  setQuery(path);
                  if (input.trim()) {
                    setTimeout(() => processQuery(), 100);
                  }
                }}
                className="text-xs font-mono justify-start"
              >
                {path}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {currentResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Query Results ({currentResult.results.length})</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="gap-2 text-xs"
                >
                  {showAdvanced ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {showAdvanced ? 'Hide' : 'Show'} Advanced
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Results List */}
              <div>
                <Label className="text-sm font-semibold mb-2 block">Results</Label>
                <ScrollArea className="h-[300px] w-full rounded-md border">
                  <div className="p-4 space-y-2">
                    {currentResult.results.length === 0 ? (
                      <div className="text-sm text-muted-foreground text-center py-8">
                        No results found for this query
                      </div>
                    ) : (
                      currentResult.results.map((result, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                          {showPaths && (
                            <div className="flex-1">
                              <div className="text-xs text-gray-600 font-mono mb-1">{result.path}</div>
                              <div className="text-sm font-mono">{String(result.value)}</div>
                            </div>
                          )}
                          
                          {showTypes && (
                            <Badge variant="outline" className="text-xs whitespace-nowrap">
                              {result.type}{result.isArray && ` (${result.length})`}
                            </Badge>
                          )}
                          
                          {showValues && (
                            <div className="text-right text-xs text-gray-600">
                              {typeof result.value === 'string' && result.value.length > 20 
                                ? `${result.value.substring(0, 20)}...`
                                : String(result.value)
                              }
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>

              {/* Advanced View */}
              {showAdvanced && (
                <div>
                  <Label className="text-sm font-semibold mb-2 block">Advanced View</Label>
                  <ScrollArea className="h-[300px] w-full rounded-md border">
                    <div className="p-4">
                      <div className="space-y-4">
                        <div>
                          <Label className="text-xs font-semibold text-gray-600">Query</Label>
                          <div className="mt-1 font-mono text-sm bg-gray-50 p-2 rounded">{currentResult.query}</div>
                        </div>
                        
                        <div>
                          <Label className="text-xs font-semibold text-gray-600">Execution Time</Label>
                          <div className="mt-1 font-mono text-sm bg-gray-50 p-2 rounded">{currentResult.executionTime.toFixed(2)}ms</div>
                        </div>
                        
                        <div>
                          <Label className="text-xs font-semibold text-gray-600">Results Count</Label>
                          <div className="mt-1 font-mono text-sm bg-gray-50 p-2 rounded">{currentResult.results.length}</div>
                        </div>
                        
                        <div>
                          <Label className="text-xs font-semibold text-gray-600">Sample Result</Label>
                          <div className="mt-1">
                            {currentResult.results.length > 0 && (
                              <pre className="bg-gray-50 p-2 rounded text-xs font-mono">
                                {JSON.stringify(currentResult.results[0], null, 2)}
                              </pre>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Query Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="auto-execute"
              checked={autoExecute}
              onCheckedChange={(checked) => updateSettings('autoExecute', checked)}
            />
            <Label htmlFor="auto-execute">Auto Execute</Label>
          </div>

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
              id="show-values"
              checked={showValues}
              onCheckedChange={(checked) => updateSettings('showValues', checked)}
            />
            <Label htmlFor="show-values">Show Values</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-advanced"
              checked={showAdvanced}
              onCheckedChange={(checked) => updateSettings('showAdvanced', checked)}
            />
            <Label htmlFor="show-advanced">Show Advanced</Label>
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
                const usersJson = JSON.stringify({
                  users: [
                    { id: 1, name: "John Doe", email: "john@example.com", age: 30 },
                    { id: 2, name: "Jane Smith", email: "jane@example.com", age: 25 },
                    { id: 3, name: "Bob Johnson", email: "bob@example.com", age: 35 }
                  ],
                  total: 3,
                  metadata: { created: "2023-01-01", version: "1.0" }
                }, null, 2);
                setInput(usersJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Database className="h-4 w-4" />
              Load User Data
            </Button>
            
            <Button
              onClick={() => {
                const productsJson = JSON.stringify({
                  products: [
                    { id: 1, name: "Laptop", price: 999.99, category: "Electronics", inStock: true },
                    { id: 2, name: "Phone", price: 699.99, category: "Electronics", inStock: false },
                    { id: 3, name: "Book", price: 29.99, category: "Education", inStock: true }
                  ],
                  categories: ["Electronics", "Education", "Clothing"]
                }, null, 2);
                setInput(productsJson);
              }}
              variant="outline"
              className="w-full"
            >
              <List className="h-4 w-4" />
              Load Product Data
            </Button>

            <Button
              onClick={() => setQuery('$.users[*].name')}
              variant="outline"
              className="w-full"
            >
              <Search className="h-4 w-4" />
              Test User Names
            </Button>

            <Button
              onClick={() => setQuery('$.products[?(@.price > 500)]')}
              variant="outline"
              className="w-full"
            >
              <Filter className="h-4 w-4" />
              Test Price Filter
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonPathTester;