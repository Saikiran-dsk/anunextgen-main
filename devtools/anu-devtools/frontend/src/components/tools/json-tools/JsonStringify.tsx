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
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  FileCode
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonStringifyProps {
  className?: string;
}

const JsonStringify: React.FC<JsonStringifyProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [useTabs, setUseTabs] = useState<boolean>(false);
  const [escapeSpecialChars, setEscapeSpecialChars] = useState<boolean>(true);
  const [handleCircular, setHandleCircular] = useState<'omit' | 'stringify' | 'error'>('omit');
  
  // Local storage
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-stringify-recent', []);

  // Parse JavaScript object from input
  const parseJsObject = useCallback((inputStr: string): any => {
    // Try to evaluate as JavaScript
    try {
      // Use Function constructor for safer evaluation
      const fn = new Function(`return (${inputStr})`);
      return fn();
    } catch (e) {
      // Try JSON parse as fallback
      try {
        return JSON.parse(inputStr);
      } catch {
        throw new Error('Invalid JavaScript object syntax');
      }
    }
  }, []);

  // Custom stringify with circular reference handling
  const customStringify = useCallback((obj: any, indent?: string | number): string => {
    const seen = new WeakSet();
    
    return JSON.stringify(obj, (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (seen.has(value)) {
          if (handleCircular === 'omit') {
            return '[Circular]';
          } else if (handleCircular === 'stringify') {
            return String(value);
          } else {
            throw new Error('Circular reference detected');
          }
        }
        seen.add(value);
      }
      return value;
    }, useTabs ? '\t' : indent);
  }, [handleCircular, useTabs]);

  // Process input
  const processInput = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setIsValid(null);
      setError(null);
      return;
    }

    try {
      const parsed = parseJsObject(input);
      const indent = useTabs ? '\t' : indentSize;
      const result = customStringify(parsed, indent);
      
      setOutput(result);
      setIsValid(true);
      setError(null);
      
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Invalid input';
      setOutput('');
      setIsValid(false);
      setError(errorMessage);
    }
  }, [input, parseJsObject, customStringify, indentSize, useTabs, recentInputs, setRecentInputs]);

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied to clipboard",
        description: "JSON string has been copied.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonStringify.copyToClipboard');
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard.",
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
      link.download = `stringified-json-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: "Your JSON file is downloading.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonStringify.downloadJson');
    }
  }, [output, toast, reportError]);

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
          <h1 className="text-2xl font-bold">JSON Stringify Online</h1>
          <p className="text-sm text-muted-foreground">
            Convert JavaScript objects to JSON strings
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Stringify</Badge>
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
            {isValid ? 'Valid JavaScript object' : `Error - ${error}`}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JavaScript Object Input</span>
              <Button
                variant="outline"
                size="sm"
                onClick={clearAll}
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Clear
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder={`// Enter a JavaScript object\n{\n  name: "John",\n  age: 30,\n  hobbies: ["reading", "coding"]\n}`}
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
              <span>JSON String Output</span>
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
            <ScrollArea className="h-[350px] w-full rounded-md border">
              <pre className="p-4 font-mono text-sm whitespace-pre-wrap">
                {output || '// JSON string will appear here'}
              </pre>
            </ScrollArea>
            
            {output && (
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>Size: {new Blob([output]).size} bytes</span>
                <span>Length: {output.length} characters</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Options */}
      <Card>
        <CardHeader>
          <CardTitle>Stringify Options</CardTitle>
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
              id="escape-special"
              checked={escapeSpecialChars}
              onCheckedChange={setEscapeSpecialChars}
            />
            <Label htmlFor="escape-special">Escape Special Characters</Label>
          </div>

          <div className="space-y-2">
            <Label>Circular Reference Handling</Label>
            <div className="flex gap-2">
              <Button
                variant={handleCircular === 'omit' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHandleCircular('omit')}
              >
                Omit
              </Button>
              <Button
                variant={handleCircular === 'stringify' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHandleCircular('stringify')}
              >
                Stringify
              </Button>
              <Button
                variant={handleCircular === 'error' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setHandleCircular('error')}
              >
                Error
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
  name: "John Doe",
  age: 30,
  email: "john@example.com",
  address: {
    street: "123 Main St",
    city: "Anytown",
    country: "USA"
  },
  hobbies: ["reading", "coding", "gaming"]
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Simple Object
            </Button>
            
            <Button
              onClick={() => {
                setInput(`{
  users: [
    { id: 1, name: "Alice", active: true },
    { id: 2, name: "Bob", active: false },
    { id: 3, name: "Charlie", active: true }
  ],
  metadata: {
    total: 3,
    page: 1
  }
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Array of Objects
            </Button>

            <Button
              onClick={() => {
                setInput(`{
  name: "Object with special chars",
  description: "This has \\"quotes\\" and \\\\ backslashes",
  newline: "Line 1\\nLine 2",
  tab: "Tab\\there",
  unicode: "Hello \\u0041\\u0042\\u0043"
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Special Characters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCode className="h-5 w-5" />
            About JSON Stringify
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This tool converts JavaScript objects to JSON strings using the <code className="bg-muted px-1 py-0.5 rounded">JSON.stringify()</code> method. 
            It supports various options including indentation, tab formatting, and circular reference handling.
            The output is a properly escaped JSON string that can be used in APIs, configuration files, or data storage.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonStringify;