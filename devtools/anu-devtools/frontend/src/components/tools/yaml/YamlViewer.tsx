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
  Info,
  Search
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface YamlViewerProps {
  className?: string;
}

// Simple YAML parser
const parseYaml = (text: string): any => {
  // Basic YAML parsing - handles simple key-value pairs, nested objects, and arrays
  const lines = text.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  
  const result: any = {};
  let currentKey = '';
  let currentArray: any[] = [];
  let inArray = false;
  let arrayKey = '';
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Handle array items
    if (trimmed.startsWith('- ')) {
      if (!inArray) {
        inArray = true;
        currentArray = [];
      }
      const value = trimmed.substring(2).trim();
      // Try to parse as number or boolean
      if (value === 'true') currentArray.push(true);
      else if (value === 'false') currentArray.push(false);
      else if (!isNaN(Number(value))) currentArray.push(Number(value));
      else currentArray.push(value.replace(/['"]/g, ''));
      continue;
    }
    
    // Save array if we're switching to a key
    if (inArray && currentKey) {
      result[currentKey] = [...currentArray];
      inArray = false;
      currentArray = [];
    }
    
    // Handle key-value pairs
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0) {
      const key = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();
      
      if (value === '' || value === '|' || value === '>') {
        currentKey = key;
        inArray = false;
      } else {
        // Parse value
        if (value === 'true') result[key] = true;
        else if (value === 'false') result[key] = false;
        else if (value === 'null' || value === '~') result[key] = null;
        else if (!isNaN(Number(value))) result[key] = Number(value);
        else result[key] = value.replace(/['"]/g, '');
      }
    }
  }
  
  // Save any remaining array
  if (inArray && currentKey && currentArray.length > 0) {
    result[currentKey] = currentArray;
  }
  
  return result;
};

const YamlViewer: React.FC<YamlViewerProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  const [input, setInput] = useState<string>('');
  const [parsedData, setParsedData] = useState<any>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('tree');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [depthLimit, setDepthLimit] = useState<number>(10);
  
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('yaml-viewer-recent', []);

  const processInput = useCallback(() => {
    if (!input.trim()) {
      setIsValid(null);
      setError(null);
      setParsedData(null);
      return;
    }

    try {
      const parsed = parseYaml(input);
      setIsValid(true);
      setError(null);
      setParsedData(parsed);
      
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Invalid YAML';
      setIsValid(false);
      setError(errorMessage);
      setParsedData(null);
    }
  }, [input, recentInputs, setRecentInputs]);

  const copyToClipboard = useCallback(async () => {
    if (!input) return;
    try {
      await navigator.clipboard.writeText(input);
      toast({ title: "Copied to clipboard", description: "YAML content has been copied." });
    } catch (error) {
      reportError(error as Error, 'YamlViewer.copyToClipboard');
    }
  }, [input, toast, reportError]);

  const downloadYaml = useCallback(() => {
    if (!input) return;
    try {
      const blob = new Blob([input], { type: 'text/yaml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `yaml-data-${Date.now()}.yaml`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({ title: "Download started", description: "Your YAML file is downloading." });
    } catch (error) {
      reportError(error as Error, 'YamlViewer.downloadYaml');
    }
  }, [input, toast, reportError]);

  const uploadFile = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setInput(e.target?.result as string);
      setTimeout(() => processInput(), 100);
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [processInput]);

  const clearAll = useCallback(() => {
    setInput('');
    setIsValid(null);
    setError(null);
    setParsedData(null);
  }, []);

  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processInput(), 100);
  }, [processInput]);

  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (input) processInput();
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [input, processInput]);

  const renderTree = (data: any, level: number = 0, keyPrefix: string = ''): React.ReactNode => {
    if (data === null || typeof data !== 'object') {
      const displayValue = String(data);
      if (searchQuery && !displayValue.toLowerCase().includes(searchQuery.toLowerCase())) {
        return null;
      }
      return (
        <div className="ml-4 py-1">
          <span className="text-purple-600 font-medium">{keyPrefix}</span>
          <span className="text-gray-500">: </span>
          <span className={typeof data === 'number' ? 'text-blue-600' : typeof data === 'boolean' ? 'text-purple-600' : 'text-green-600'}>
            {displayValue}
          </span>
        </div>
      );
    }

    if (Array.isArray(data)) {
      if (data.length === 0) return <div className="ml-4 py-1"><span className="text-gray-500">[]</span></div>;
      
      return (
        <div className="ml-4">
          <div className="py-1"><span className="text-gray-500">Array[{data.length}]</span></div>
          <div className="border-l border-gray-300 ml-2 pl-2">
            {data.slice(0, 20).map((item, index) => (
              <div key={index} className="py-1">
                <span className="text-gray-500 mr-2">[{index}]</span>
                {renderTree(item, level + 1, '')}
              </div>
            ))}
            {data.length > 20 && <div className="text-gray-400 italic">... and {data.length - 20} more items</div>}
          </div>
        </div>
      );
    }

    const keys = Object.keys(data);
    if (keys.length === 0) return <div className="ml-4 py-1"><span className="text-gray-500">{'{}'}</span></div>;

    return (
      <div className="ml-4">
        <div className="py-1"><span className="text-gray-500">Object{'{'}{keys.length} keys{')'}</span></div>
        <div className="border-l border-gray-300 ml-2 pl-2">
          {keys.slice(0, 30).map(key => {
            const fullKey = keyPrefix ? `${keyPrefix}.${key}` : key;
            if (searchQuery && !key.toLowerCase().includes(searchQuery.toLowerCase())) return null;
            return (
              <div key={key} className="py-1">
                <span className="text-purple-600 font-medium">{key}</span>
                <span className="text-gray-500">: </span>
                {renderTree(data[key], level + 1, fullKey)}
              </div>
            );
          })}
          {keys.length > 30 && <div className="text-gray-400 italic">... and {keys.length - 30} more keys</div>}
        </div>
      </div>
    );
  };

  const stats = useMemo(() => {
    if (!parsedData) return null;
    const countKeys = (obj: any): number => {
      if (obj === null || typeof obj !== 'object') return 0;
      if (Array.isArray(obj)) return obj.reduce((sum, item) => sum + countKeys(item), 0);
      const keys = Object.keys(obj);
      return keys.length + keys.reduce((sum, key) => sum + countKeys(obj[key]), 0);
    };
    return {
      keys: countKeys(parsedData),
      lines: input.split('\n').length,
      size: new Blob([input]).size + ' bytes'
    };
  }, [parsedData, input]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">YAML Viewer</h1>
          <p className="text-sm text-muted-foreground">Interactive tree view of YAML structure</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">YAML Tools</Badge>
          <Badge variant="secondary">Viewer</Badge>
        </div>
      </div>

      {isValid !== null && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${
          isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          {isValid ? <CheckCircle className="h-4 w-4 text-green-600" /> : <AlertCircle className="h-4 w-4 text-red-600" />}
          <span className={`text-sm ${isValid ? 'text-green-700' : 'text-red-700'}`}>
            {isValid ? 'Valid YAML' : `Invalid YAML - ${error}`}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Input YAML</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={clearAll} className="gap-2">
                  <RefreshCw className="h-4 w-4" /> Clear
                </Button>
                <Label htmlFor="upload-yaml" className="cursor-pointer">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Upload className="h-4 w-4" /> Upload
                  </Button>
                  <Input id="upload-yaml" type="file" accept=".yaml,.yml,.txt" onChange={uploadFile} className="hidden" />
                </Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your YAML here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
            />
            {recentInputs.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Recent Inputs</Label>
                <div className="flex flex-wrap gap-2">
                  {recentInputs.map((ri, i) => (
                    <Button key={i} variant="outline" size="sm" onClick={() => loadRecentInput(ri)} className="text-xs max-w-xs truncate">
                      {ri.length > 30 ? `${ri.substring(0, 30)}...` : ri}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Structure View</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!input} className="gap-2">
                  <Copy className="h-4 w-4" /> Copy
                </Button>
                <Button variant="outline" size="sm" onClick={downloadYaml} disabled={!input} className="gap-2">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger value="tree">Tree</TabsTrigger>
                <TabsTrigger value="code">Code</TabsTrigger>
                <TabsTrigger value="info">Info</TabsTrigger>
              </TabsList>
              <TabsContent value="tree">
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search keys..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <ScrollArea className="h-[250px] w-full rounded-md border p-4">
                  {parsedData ? renderTree(parsedData) : <div className="h-[250px] flex items-center justify-center text-muted-foreground"><FileText className="h-12 w-12 mb-2" /><p>Enter YAML to see structure</p></div>}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="code">
                <ScrollArea className="h-[250px] w-full rounded-md border">
                  <pre className="p-4 font-mono text-sm whitespace-pre-wrap">
                    {input || '// No YAML input'}
                  </pre>
                </ScrollArea>
              </TabsContent>
              <TabsContent value="info">
                {stats ? (
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 bg-muted rounded"><span className="font-medium">Total Keys:</span><span>{stats.keys}</span></div>
                    <div className="flex justify-between p-3 bg-muted rounded"><span className="font-medium">Lines:</span><span>{stats.lines}</span></div>
                    <div className="flex justify-between p-3 bg-muted rounded"><span className="font-medium">Size:</span><span>{stats.size}</span></div>
                  </div>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-muted-foreground"><Info className="h-12 w-12 mb-2" /><p>No data to analyze</p></div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>View Options</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Label>Depth Limit:</Label>
            <Input type="number" min="1" max="20" value={depthLimit} onChange={(e) => setDepthLimit(parseInt(e.target.value))} className="w-20" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="w-full" onClick={() => setInput('name: John Doe\nage: 30\nemail: john@example.com\naddress:\n  street: 123 Main St\n  city: Anytown\n  country: USA')}>Load Simple YAML</Button>
            <Button variant="outline" className="w-full" onClick={() => setInput('users:\n  - name: Alice\n    age: 25\n  - name: Bob\n    age: 30\n  - name: Charlie\n    age: 35')}>Load Array YAML</Button>
            <Button variant="outline" className="w-full" onClick={() => setInput('server:\n  host: localhost\n  port: 8080\n  database:\n    name: mydb\n    user: admin\n    password: secret\n  logging:\n    level: info\n    file: /var/log/app.log')}>Load Config YAML</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default YamlViewer;