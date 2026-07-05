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
  Minimize,
  Maximize
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonPrettyPrintProps {
  className?: string;
}

const JsonPrettyPrint: React.FC<JsonPrettyPrintProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [isValidJson, setIsValidJson] = useState<boolean | null>(null);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [useTabs, setUseTabs] = useState<boolean>(false);
  const [sortKeys, setSortKeys] = useState<boolean>(false);
  const [arrayFormatting, setArrayFormatting] = useState<'default' | 'multiline' | 'compact'>('default');
  const [stringQuoting, setStringQuoting] = useState<'single' | 'double'>('double');
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  
  // Local storage for settings
  const [settings, setSettings] = useLocalStorage('json-pretty-print-settings', {
    indentSize: 2,
    useTabs: false,
    sortKeys: false,
    arrayFormatting: 'default',
    stringQuoting: 'double',
    showLineNumbers: true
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

  // Pretty print JSON function
  const prettyPrintJson = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      const indent = useTabs ? '\t' : indentSize;
      
      // Custom replacer for string quoting
      const replacer = stringQuoting === 'single' 
        ? (key: string, value: any) => {
            if (typeof value === 'string') {
              return value.replace(/'/g, "\\'");
            }
            return value;
          }
        : null;

      // Custom formatting for arrays
      const formatArray = (arr: any[], depth: number = 0): string => {
        if (arrayFormatting === 'compact' && arr.length <= 3) {
          return `[${arr.map(item => JSON.stringify(item)).join(', ')}]`;
        }
        
        const indentStr = useTabs ? '\t'.repeat(depth + 1) : ' '.repeat((depth + 1) * indentSize);
        const items = arr.map(item => {
          if (typeof item === 'object' && item !== null) {
            return `\n${indentStr}${JSON.stringify(item, null, indent)}`;
          }
          return ` ${JSON.stringify(item)}`;
        }).join(',');
        
        return `[\n${indentStr}${items.substring(1)}\n${useTabs ? '\t'.repeat(depth) : ' '.repeat(depth * indentSize)}]`;
      };

      let formatted = JSON.stringify(parsed, sortKeys ? Object.keys(parsed).sort() : null, indent);
      
      // Apply array formatting
      if (arrayFormatting !== 'default') {
        formatted = formatted.replace(/\[[^\[\]]*\]/g, (match) => {
          try {
            const arr = JSON.parse(match);
            if (Array.isArray(arr)) {
              return formatArray(arr);
            }
          } catch (e) {
            // Not a simple array, keep original
          }
          return match;
        });
      }

      return formatted;
    } catch (error) {
      reportError(error as Error, 'JsonPrettyPrint.prettyPrintJson');
      return 'Invalid JSON';
    }
  }, [indentSize, useTabs, sortKeys, stringQuoting, arrayFormatting, reportError]);

  // Process input
  const processInput = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setIsValidJson(null);
      return;
    }

    const valid = validateJson(input);
    setIsValidJson(valid);

    if (valid) {
      const result = prettyPrintJson(input);
      setOutput(result);
      
      // Add to recent inputs
      const recentInputs = JSON.parse(localStorage.getItem('json-pretty-print-recent') || '[]');
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        localStorage.setItem('json-pretty-print-recent', JSON.stringify(newRecentInputs));
      }
    } else {
      setOutput('Invalid JSON - Please check your input');
      setOutput('');
    }
  }, [input, validateJson, prettyPrintJson]);

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied to clipboard",
        description: "Pretty printed JSON has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonPrettyPrint.copyToClipboard');
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard. Please try again.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download JSON
  const downloadJson = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pretty-printed-json-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: "Your pretty printed JSON file is downloading.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonPrettyPrint.downloadJson');
      toast({
        title: "Download failed",
        description: "Unable to download file. Please try again.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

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
    setOutput('');
    setIsValidJson(null);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processInput(), 100);
  }, [processInput]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'indentSize':
        setIndentSize(value);
        break;
      case 'useTabs':
        setUseTabs(value);
        break;
      case 'sortKeys':
        setSortKeys(value);
        break;
      case 'arrayFormatting':
        setArrayFormatting(value);
        break;
      case 'stringQuoting':
        setStringQuoting(value);
        break;
      case 'showLineNumbers':
        setShowLineNumbers(value);
        break;
    }
    
    // Re-process if we have input
    if (input) {
      setTimeout(() => processInput(), 100);
    }
  }, [setSettings, input, processInput]);

  // Initialize settings
  React.useEffect(() => {
    setIndentSize(settings.indentSize || 2);
    setUseTabs(settings.useTabs || false);
    setSortKeys(settings.sortKeys || false);
    setArrayFormatting(settings.arrayFormatting || 'default');
    setStringQuoting(settings.stringQuoting || 'double');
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

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Pretty Print</h1>
          <p className="text-sm text-muted-foreground">
            Human-readable JSON formatting with advanced options
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Pretty Print</Badge>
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
                <Label htmlFor="upload-json-pretty" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload
                  </Button>
                  <Input
                    id="upload-json-pretty"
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
              const recentInputs = JSON.parse(localStorage.getItem('json-pretty-print-recent') || '[]');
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

        {/* Output Section */}
        <Card className={isFullscreen ? "fixed inset-4 z-50" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Pretty Printed JSON</span>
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
                  disabled={!output}
                  className="gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadJson}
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
            <ScrollArea className="h-[300px] w-full rounded-md border">
              <pre className={`p-4 font-mono text-sm ${
                showLineNumbers ? 'whitespace-pre-wrap' : 'whitespace-pre'
              }`}>
                {output || 'No output yet. Please enter valid JSON in the input field.'}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Pretty Print Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <Label htmlFor="indent-size-pretty">Indent Size</Label>
            <Input
              id="indent-size-pretty"
              type="number"
              min="1"
              max="8"
              value={indentSize}
              onChange={(e) => updateSettings('indentSize', parseInt(e.target.value))}
              disabled={useTabs}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="use-tabs-pretty"
              checked={useTabs}
              onCheckedChange={(checked) => updateSettings('useTabs', checked)}
            />
            <Label htmlFor="use-tabs-pretty">Use Tabs</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="sort-keys-pretty"
              checked={sortKeys}
              onCheckedChange={(checked) => updateSettings('sortKeys', checked)}
            />
            <Label htmlFor="sort-keys-pretty">Sort Keys</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="array-formatting">Array Formatting</Label>
            <select
              id="array-formatting"
              value={arrayFormatting}
              onChange={(e) => updateSettings('arrayFormatting', e.target.value)}
              className="w-full p-2 border rounded-md bg-background text-foreground"
            >
              <option value="default">Default</option>
              <option value="multiline">Multiline</option>
              <option value="compact">Compact</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="string-quoting">String Quoting</Label>
            <select
              id="string-quoting"
              value={stringQuoting}
              onChange={(e) => updateSettings('stringQuoting', e.target.value)}
              className="w-full p-2 border rounded-md bg-background text-foreground"
            >
              <option value="double">Double Quotes</option>
              <option value="single">Single Quotes</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-line-numbers-pretty"
              checked={showLineNumbers}
              onCheckedChange={(checked) => updateSettings('showLineNumbers', checked)}
            />
            <Label htmlFor="show-line-numbers-pretty">Show Line Numbers</Label>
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
                  hobbies: ["reading", "coding", "gaming"]
                }, null, 4);
                setInput(sampleJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Sample JSON
            </Button>
            
            <Button
              onClick={() => {
                const minified = '{"name":"John","age":30,"city":"NYC","details":{"bio":"Software Developer","skills":["JavaScript","React","Node.js"]}}';
                setInput(minified);
              }}
              variant="outline"
              className="w-full"
            >
              Load Minified JSON
            </Button>

            <Button
              onClick={() => {
                const nestedJson = JSON.stringify({
                  users: Array.from({ length: 50 }, (_, i) => ({
                    id: i + 1,
                    name: `User ${i + 1}`,
                    email: `user${i + 1}@example.com`,
                    profile: {
                      bio: `This is user ${i + 1}'s bio with detailed information about their interests and preferences.`,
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
                    { id: 1, name: "Item 1", category: "A", price: 10.99 },
                    { id: 2, name: "Item 2", category: "B", price: 20.99 },
                    { id: 3, name: "Item 3", category: "A", price: 15.99 },
                    { id: 4, name: "Item 4", category: "C", price: 25.99 }
                  ],
                  metadata: {
                    total: 4,
                    categories: ["A", "B", "C"],
                    currency: "USD"
                  }
                }, null, 2);
                setInput(arrayJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Array JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonPrettyPrint;