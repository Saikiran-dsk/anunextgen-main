import React, { useState, useCallback, useMemo } from 'react';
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
  FileText,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonReaderProps {
  className?: string;
}

interface JsonStructureInfo {
  type: string;
  keys?: string[];
  keyCount?: number;
  arrayLength?: number;
  depth?: number;
  size?: string;
}

const JsonReader: React.FC<JsonReaderProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>('structure');
  const [validationStrictness, setValidationStrictness] = useState<'strict' | 'lax'>('strict');
  
  // Local storage
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-reader-recent', []);

  // Calculate structure info
  const structureInfo = useMemo((): JsonStructureInfo | null => {
    if (!parsedData) return null;
    
    const getType = (value: any): string => {
      if (value === null) return 'null';
      if (Array.isArray(value)) return 'array';
      return typeof value;
    };
    
    const type = getType(parsedData);
    let keys: string[] = [];
    let keyCount = 0;
    let arrayLength: number | undefined;
    let depth = 0;
    
    const calculateDepth = (obj: any, currentDepth: number): number => {
      if (obj === null || typeof obj !== 'object') return currentDepth;
      
      let maxDepth = currentDepth + 1;
      
      if (Array.isArray(obj)) {
        for (const item of obj) {
          maxDepth = Math.max(maxDepth, calculateDepth(item, currentDepth + 1));
        }
      } else {
        for (const key of Object.keys(obj)) {
          maxDepth = Math.max(maxDepth, calculateDepth(obj[key], currentDepth + 1));
        }
      }
      
      return maxDepth;
    };
    
    if (type === 'object') {
      keys = Object.keys(parsedData);
      keyCount = keys.length;
      depth = calculateDepth(parsedData, 0);
    } else if (type === 'array') {
      arrayLength = parsedData.length;
      depth = calculateDepth(parsedData, 0);
    }
    
    return {
      type,
      keys: type === 'object' ? keys : undefined,
      keyCount,
      arrayLength,
      depth,
      size: new Blob([input]).size.toString() + ' bytes'
    };
  }, [parsedData, input]);

  // Validate JSON
  const validateJson = useCallback((jsonString: string): { valid: boolean; error?: string } => {
    if (!jsonString.trim()) {
      return { valid: false, error: 'Empty input' };
    }
    
    try {
      const parsed = JSON.parse(jsonString);
      
      if (validationStrictness === 'strict') {
        // In strict mode, only objects and arrays are valid at root level
        if (typeof parsed !== 'object' || parsed === null) {
          if (validationStrictness === 'strict') {
            return { 
              valid: false, 
              error: 'Strict mode: Root element must be an object or array' 
            };
          }
        }
      }
      
      return { valid: true };
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Unknown parsing error';
      return { valid: false, error: errorMessage };
    }
  }, [validationStrictness]);

  // Process input
  const processInput = useCallback(() => {
    if (!input.trim()) {
      setIsValid(null);
      setError(null);
      setParsedData(null);
      return;
    }

    const result = validateJson(input);
    setIsValid(result.valid);
    
    if (result.valid) {
      setError(null);
      setParsedData(JSON.parse(input));
      
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
    } else {
      setError(result.error || 'Invalid JSON');
      setParsedData(null);
    }
  }, [input, validateJson, recentInputs, setRecentInputs]);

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
      reportError(error as Error, 'JsonReader.copyToClipboard');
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
      reportError(error as Error, 'JsonReader.downloadJson');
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
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processInput(), 100);
  }, [processInput]);

  // Auto-process on input change (debounced)
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (input) {
        processInput();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, processInput]);

  // Render structure tree
  const renderStructureTree = (data: any, level: number = 0): React.ReactNode => {
    if (data === null) {
      return <span className="text-gray-500">null</span>;
    }
    
    if (typeof data !== 'object') {
      return <span className="text-blue-600">{String(data)}</span>;
    }
    
    if (Array.isArray(data)) {
      if (data.length === 0) {
        return <span className="text-gray-500">[]</span>;
      }
      
      return (
        <div className="ml-4">
          <span className="text-gray-500">Array[{data.length}]</span>
          <div className="border-l border-gray-300 ml-2 pl-2">
            {data.slice(0, 10).map((item, index) => (
              <div key={index} className="py-1">
                <span className="text-gray-500 mr-2">[{index}]</span>
                {renderStructureTree(item, level + 1)}
              </div>
            ))}
            {data.length > 10 && (
              <div className="text-gray-400 italic">... and {data.length - 10} more items</div>
            )}
          </div>
        </div>
      );
    }
    
    // Object
    const keys = Object.keys(data);
    if (keys.length === 0) {
      return <span className="text-gray-500">{'{}'}</span>;
    }
    
    return (
      <div className="ml-4">
        <span className="text-gray-500">Object{'{'}{keys.length} keys{')'}</span>
        <div className="border-l border-gray-300 ml-2 pl-2">
          {keys.slice(0, 20).map(key => (
            <div key={key} className="py-1">
              <span className="text-purple-600 font-medium">{key}</span>
              <span className="text-gray-500 mr-2">:</span>
              {renderStructureTree(data[key], level + 1)}
            </div>
          ))}
          {keys.length > 20 && (
            <div className="text-gray-400 italic">... and {keys.length - 20} more keys</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Reader</h1>
          <p className="text-sm text-muted-foreground">
            Read and analyze JSON structure with validation
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Reader</Badge>
        </div>
      </div>

      {/* Status Indicator */}
      {isValid !== null && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${
          isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {isValid ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span className={`text-sm ${
            isValid ? 'text-green-700' : 'text-red-700'
          }`}>
            {isValid ? 'Valid JSON - Ready to read' : `Invalid JSON - ${error}`}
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
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your JSON here to read and analyze..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
            />
            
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

        {/* Output Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Structure Analysis</span>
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
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger value="structure">Structure</TabsTrigger>
                <TabsTrigger value="info">Info</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
              
              <TabsContent value="structure" className="space-y-4">
                {parsedData ? (
                  <ScrollArea className="h-[300px] w-full rounded-md border p-4">
                    {renderStructureTree(parsedData)}
                  </ScrollArea>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <FileText className="h-12 w-12 mb-2" />
                    <p>Enter JSON to see structure</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="info" className="space-y-4">
                {structureInfo ? (
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 bg-muted rounded">
                      <span className="font-medium">Type:</span>
                      <Badge>{structureInfo.type}</Badge>
                    </div>
                    {structureInfo.keyCount !== undefined && (
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Keys:</span>
                        <span>{structureInfo.keyCount}</span>
                      </div>
                    )}
                    {structureInfo.arrayLength !== undefined && (
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Array Length:</span>
                        <span>{structureInfo.arrayLength}</span>
                      </div>
                    )}
                    {structureInfo.depth && (
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Max Depth:</span>
                        <span>{structureInfo.depth}</span>
                      </div>
                    )}
                    {structureInfo.size && (
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Size:</span>
                        <span>{structureInfo.size}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <Info className="h-12 w-12 mb-2" />
                    <p>No data to analyze</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="preview" className="space-y-4">
                {parsedData ? (
                  <ScrollArea className="h-[300px] w-full rounded-md border p-4">
                    <pre className="font-mono text-sm whitespace-pre-wrap">
                      {JSON.stringify(parsedData, null, 2)}
                    </pre>
                  </ScrollArea>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <FileText className="h-12 w-12 mb-2" />
                    <p>No data to preview</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Validation Options */}
      <Card>
        <CardHeader>
          <CardTitle>Validation Options</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Label>Validation Mode:</Label>
            <Button
              variant={validationStrictness === 'strict' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setValidationStrictness('strict')}
            >
              Strict (Object/Array only)
            </Button>
            <Button
              variant={validationStrictness === 'lax' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setValidationStrictness('lax')}
            >
              Lax (Any valid JSON)
            </Button>
          </div>
        </CardContent>
      </Card>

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
                  email: "john@example.com"
                }, null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Simple Object
            </Button>
            
            <Button
              onClick={() => {
                setInput(JSON.stringify([
                  { id: 1, name: "Item 1" },
                  { id: 2, name: "Item 2" },
                  { id: 3, name: "Item 3" }
                ], null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Array
            </Button>

            <Button
              onClick={() => {
                setInput(JSON.stringify({
                  level1: {
                    level2: {
                      level3: {
                        level4: {
                          data: "Deep nesting example"
                        }
                      }
                    }
                  }
                }, null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Nested Object
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonReader;