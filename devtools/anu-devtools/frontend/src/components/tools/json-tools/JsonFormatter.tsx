import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
  Eye,
  EyeOff
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonFormatterProps {
  className?: string;
}

const JsonFormatter: React.FC<JsonFormatterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [isFormatted, setIsFormatted] = useState<boolean>(false);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [useTabs, setUseTabs] = useState<boolean>(false);
  const [sortKeys, setSortKeys] = useState<boolean>(false);
  const [compactOutput, setCompactOutput] = useState<boolean>(false);
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);
  const [isValidJson, setIsValidJson] = useState<boolean | null>(null);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-formatter-recent', []);
  const [settings, setSettings] = useLocalStorage('json-formatter-settings', {
    indentSize: 2,
    useTabs: false,
    sortKeys: false,
    compactOutput: false,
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

  // Format JSON function
  const formatJson = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      const indent = useTabs ? '\t' : indentSize;
      const formatted = JSON.stringify(parsed, sortKeys ? Object.keys(parsed).sort() : null, indent);
      return formatted;
    } catch (error) {
      reportError(error as Error, 'JsonFormatter.formatJson');
      return 'Invalid JSON';
    }
  }, [indentSize, useTabs, sortKeys, reportError]);

  // Compact JSON function
  const compactJson = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed);
    } catch (error) {
      reportError(error as Error, 'JsonFormatter.compactJson');
      return 'Invalid JSON';
    }
  }, [reportError]);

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
      const result = compactOutput ? compactJson(input) : formatJson(input);
      setOutput(result);
      setIsFormatted(!compactOutput);
      
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
    } else {
      setOutput('Invalid JSON - Please check your input');
      setOutput('');
      setIsFormatted(false);
    }
  }, [input, validateJson, compactOutput, compactJson, formatJson, recentInputs, setRecentInputs]);

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied to clipboard",
        description: "Formatted JSON has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonFormatter.copyToClipboard');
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
      link.download = `formatted-json-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: "Your formatted JSON file is downloading.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonFormatter.downloadJson');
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
    setIsFormatted(false);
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
      case 'compactOutput':
        setCompactOutput(value);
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
    setCompactOutput(settings.compactOutput || false);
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
          <h1 className="text-2xl font-bold">JSON Formatter</h1>
          <p className="text-sm text-muted-foreground">
            Format, validate, and beautify your JSON data
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Formatter</Badge>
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
                <Label htmlFor="upload-json" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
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
              placeholder="Paste your JSON here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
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

        {/* Output Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Formatted JSON</span>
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

      {/* Settings */}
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
              onChange={(e) => updateSettings('indentSize', parseInt(e.target.value))}
              disabled={useTabs}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="use-tabs"
              checked={useTabs}
              onCheckedChange={(checked) => updateSettings('useTabs', checked)}
            />
            <Label htmlFor="use-tabs">Use Tabs</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="sort-keys"
              checked={sortKeys}
              onCheckedChange={(checked) => updateSettings('sortKeys', checked)}
            />
            <Label htmlFor="sort-keys">Sort Keys</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="compact-output"
              checked={compactOutput}
              onCheckedChange={(checked) => updateSettings('compactOutput', checked)}
            />
            <Label htmlFor="compact-output">Compact Output</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-line-numbers"
              checked={showLineNumbers}
              onCheckedChange={(checked) => updateSettings('showLineNumbers', checked)}
            />
            <Label htmlFor="show-line-numbers">Show Line Numbers</Label>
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
                const minified = '{"name":"John","age":30,"city":"NYC"}';
                setInput(minified);
              }}
              variant="outline"
              className="w-full"
            >
              Load Minified JSON
            </Button>

            <Button
              onClick={() => {
                const invalidJson = '{"name": "John", "age": 30,}';
                setInput(invalidJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Invalid JSON
            </Button>

            <Button
              onClick={() => {
                const largeJson = JSON.stringify({
                  users: Array.from({ length: 100 }, (_, i) => ({
                    id: i + 1,
                    name: `User ${i + 1}`,
                    email: `user${i + 1}@example.com`,
                    profile: {
                      bio: `This is user ${i + 1}'s bio`,
                      settings: {
                        theme: i % 2 === 0 ? 'dark' : 'light',
                        notifications: true,
                        language: 'en'
                      }
                    }
                  }))
                }, null, 2);
                setInput(largeJson);
              }}
              variant="outline"
              className="w-full"
            >
              Load Large JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonFormatter;