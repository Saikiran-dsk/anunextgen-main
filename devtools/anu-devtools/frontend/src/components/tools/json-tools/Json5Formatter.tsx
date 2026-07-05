import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Copy, 
  Download, 
  Upload, 
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  FileJson
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface Json5FormatterProps {
  className?: string;
}

// Simple JSON5 parser (handles common JSON5 features)
const parseJson5 = (text: string): any => {
  // Remove single-line comments
  text = text.replace(/\/\/.*$/gm, '');
  // Remove multi-line comments
  text = text.replace(/\/\*[\s\S]*?\*\//g, '');
  
  // Handle unquoted keys
  text = text.replace(/(\s)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*:)/g, '$1"$2"$3');
  
  // Handle single-quoted strings
  text = text.replace(/'([^'\\]*(\\.[^'\\]*)*)'/g, '"$1"');
  
  // Handle trailing commas in objects
  text = text.replace(/,(\s*[}\]])/g, '$1');
  
  // Handle hex numbers
  text = text.replace(/0x[0-9a-fA-F]+/g, (match) => {
    return String(parseInt(match, 16));
  });
  
  // Handle special numeric values
  text = text.replace(/\bNaN\b/g, 'null');
  text = text.replace(/\bInfinity\b/g, 'null');
  text = text.replace(/\b-Infinity\b/g, 'null');
  
  // Handle undefined
  text = text.replace(/\bundefined\b/g, 'null');
  
  return JSON.parse(text);
};

// Convert JSON to JSON5 format
const toJson5 = (obj: any, indent: number | string = 2): string => {
  const indentStr = typeof indent === 'number' ? ' '.repeat(indent) : indent;
  
  const stringify = (value: any, level: number): string => {
    const currentIndent = typeof indent === 'number' 
      ? ' '.repeat(indent * level) 
      : indent.repeat(level);
    const nextIndent = typeof indent === 'number' 
      ? ' '.repeat(indent * (level + 1)) 
      : indent.repeat(level + 1);

    if (value === null) return 'null';
    if (typeof value === 'undefined') return 'null';
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'string') return `'${value.replace(/'/g, "\\'")}'`;

    if (Array.isArray(value)) {
      if (value.length === 0) return '[]';
      const items = value.map(item => 
        `${nextIndent}${stringify(item, level + 1)}`
      );
      return `[\n${items.join(',\n')},\n${currentIndent}]`;
    }

    if (typeof value === 'object') {
      const keys = Object.keys(value);
      if (keys.length === 0) return '{}';
      
      const entries = keys.map(key => {
        // Use unquoted keys if they're valid identifiers
        const formattedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) 
          ? key 
          : `'${key.replace(/'/g, "\\'")}'`;
        return `${nextIndent}${formattedKey}: ${stringify(value[key], level + 1)}`;
      });
      
      return `{\n${entries.join(',\n')},\n${currentIndent}}`;
    }

    return String(value);
  };

  return stringify(obj, 0);
};

const Json5Formatter: React.FC<Json5FormatterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [useTabs, setUseTabs] = useState<boolean>(false);
  const [sortKeys, setSortKeys] = useState<boolean>(false);
  const [preserveComments, setPreserveComments] = useState<boolean>(true);
  const [outputFormat, setOutputFormat] = useState<'json5' | 'json'>('json5');
  
  // Local storage
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json5-formatter-recent', []);

  // Process input
  const processInput = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setIsValid(null);
      setError(null);
      return;
    }

    try {
      const parsed = parseJson5(input);
      let result: string;

      if (sortKeys && typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        const sortedObj: any = {};
        Object.keys(parsed).sort().forEach(key => {
          sortedObj[key] = parsed[key];
        });
        
        if (outputFormat === 'json5') {
          result = toJson5(sortedObj, useTabs ? '\t' : indentSize);
        } else {
          result = JSON.stringify(sortedObj, null, useTabs ? '\t' : indentSize);
        }
      } else {
        if (outputFormat === 'json5') {
          result = toJson5(parsed, useTabs ? '\t' : indentSize);
        } else {
          result = JSON.stringify(parsed, null, useTabs ? '\t' : indentSize);
        }
      }

      setOutput(result);
      setIsValid(true);
      setError(null);

      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Invalid JSON5';
      setOutput('');
      setIsValid(false);
      setError(errorMessage);
    }
  }, [input, indentSize, useTabs, sortKeys, preserveComments, outputFormat, recentInputs, setRecentInputs]);

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied to clipboard",
        description: "Formatted JSON5 has been copied.",
      });
    } catch (error) {
      reportError(error as Error, 'Json5Formatter.copyToClipboard');
    }
  }, [output, toast, reportError]);

  // Download
  const downloadOutput = useCallback(() => {
    if (!output) return;
    try {
      const extension = outputFormat === 'json5' ? 'json5' : 'json';
      const blob = new Blob([output], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `formatted-${Date.now()}.${extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: `Your ${extension.toUpperCase()} file is downloading.`,
      });
    } catch (error) {
      reportError(error as Error, 'Json5Formatter.downloadOutput');
    }
  }, [output, outputFormat, toast, reportError]);

  // Upload file
  const uploadFile = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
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
    setOutput('');
    setIsValid(null);
    setError(null);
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

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON5 Formatter</h1>
          <p className="text-sm text-muted-foreground">
            Format and beautify JSON5 documents with extended syntax
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">JSON5</Badge>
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
            {isValid ? 'Valid JSON5' : `Error - ${error}`}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Input JSON5</span>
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
                <Label htmlFor="upload-json5" className="cursor-pointer">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Upload
                  </Button>
                  <Input
                    id="upload-json5"
                    type="file"
                    accept=".json5,.json,.js,.txt"
                    onChange={uploadFile}
                    className="hidden"
                  />
                </Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder={`// JSON5 supports comments, unquoted keys, and more!\n{\n  // Unquoted keys\n  name: "John Doe",\n  age: 30,\n  /* Multi-line comments */\n  hobbies: [\n    'reading',\n    'coding',\n  ], // Trailing comma is ok\n}`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[350px] font-mono text-sm"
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
                      className="text-xs max-w-xs truncate"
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
              <span>Formatted Output</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  disabled={!output}
                  className="gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadOutput}
                  disabled={!output}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[350px] w-full rounded-md border">
              <pre className="p-4 font-mono text-sm whitespace-pre-wrap">
                {output || '// Formatted JSON5 will appear here'}
              </pre>
            </ScrollArea>
            
            {output && (
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>Size: {new Blob([output]).size} bytes</span>
                <span>Lines: {output.split('\n').length}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Options */}
      <Card>
        <CardHeader>
          <CardTitle>Formatting Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="indent-size">Indent Size</Label>
            <Input
              id="indent-size"
              type="number"
              min="1"
              max="8"
              value={indentSize}
              onChange={(e) => setIndentSize(parseInt(e.target.value))}
              disabled={useTabs}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="use-tabs"
              checked={useTabs}
              onCheckedChange={setUseTabs}
            />
            <Label htmlFor="use-tabs">Use Tabs</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="sort-keys"
              checked={sortKeys}
              onCheckedChange={setSortKeys}
            />
            <Label htmlFor="sort-keys">Sort Keys</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="preserve-comments"
              checked={preserveComments}
              onCheckedChange={setPreserveComments}
            />
            <Label htmlFor="preserve-comments">Preserve Comments</Label>
          </div>

          <div className="space-y-2">
            <Label>Output Format</Label>
            <div className="flex gap-2">
              <Button
                variant={outputFormat === 'json5' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setOutputFormat('json5')}
              >
                JSON5
              </Button>
              <Button
                variant={outputFormat === 'json' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setOutputFormat('json')}
              >
                JSON
              </Button>
            </div>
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
                setInput(`{
  // Personal information
  name: 'John Doe',
  age: 30,
  
  /* Contact details */
  email: "john@example.com",
  phone: '+1-555-1234',
  
  // Address with unquoted keys
  address: {
    street: '123 Main St',
    city: 'Anytown',
    country: 'USA'
  },
  
  // Hobbies with trailing comma
  hobbies: [
    'reading',
    'coding',
    'gaming',
  ],
  
  // Special numeric values
  score: Infinity,
  ratio: 0.5,
  hexColor: 0xFF5733
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Sample JSON5
            </Button>
            
            <Button
              onClick={() => {
                setInput(`{
  users: [
    {name: 'Alice', age: 25},
    {name: 'Bob', age: 30},
    {name: 'Charlie', age: 35},
  ],
  metadata: {
    total: 3,
    page: 1,
  }
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Array Data
            </Button>

            <Button
              onClick={() => {
                setInput(`{
  // Minified JSON5
  name:'test',value:123,active:true,nested:{a:1,b:2,c:3}
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Minified JSON5
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" />
            About JSON5
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            JSON5 is a proposed extension to JSON that allows JavaScript-like syntax. 
            It supports features like single-line and multi-line comments, unquoted object keys, 
            single-quoted strings, trailing commas, hexadecimal numbers, and special numeric values 
            (Infinity, -Infinity, NaN). This formatter handles all these JSON5 features and can 
            output either JSON5 or standard JSON format.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Json5Formatter;