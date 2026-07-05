import React, { useState, useCallback, useMemo } from 'react';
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
  ArrowUpDown,
  ArrowUpAZ,
  ArrowDownZA
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonSorterProps {
  className?: string;
}

const JsonSorter: React.FC<JsonSorterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [sortKeys, setSortKeys] = useState<boolean>(true);
  const [sortArrays, setSortArrays] = useState<boolean>(false);
  const [recursive, setRecursive] = useState<boolean>(true);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [caseSensitive, setCaseSensitive] = useState<boolean>(false);
  
  // Local storage
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-sorter-recent', []);

  // Sort function
  const sortValue = useCallback((value: any, direction: 'asc' | 'desc' = 'asc'): any => {
    if (value === null || typeof value !== 'object') {
      return value;
    }

    if (Array.isArray(value)) {
      const sorted = [...value].sort((a, b) => {
        // Try to sort primitives directly
        if (typeof a !== 'object' && typeof b !== 'object') {
          const comparison = compareValues(a, b);
          return direction === 'desc' ? -comparison : comparison;
        }
        // For objects, try to sort by first comparable property
        return 0;
      });

      if (recursive) {
        return sorted.map(item => sortValue(item, direction));
      }
      return sorted;
    }

    // Sort object keys
    const keys = Object.keys(value);
    const sortedKeys = [...keys].sort((a, b) => {
      const keyA = caseSensitive ? a : a.toLowerCase();
      const keyB = caseSensitive ? b : b.toLowerCase();
      
      if (keyA < keyB) return direction === 'desc' ? 1 : -1;
      if (keyA > keyB) return direction === 'desc' ? -1 : 1;
      return 0;
    });

    const sortedObj: any = {};
    for (const key of sortedKeys) {
      if (recursive) {
        sortedObj[key] = sortValue(value[key], direction);
      } else {
        sortedObj[key] = value[key];
      }
    }

    return sortedObj;
  }, [recursive, caseSensitive]);

  // Compare values for sorting
  const compareValues = useCallback((a: any, b: any): number => {
    // Handle null/undefined
    if (a === null && b === null) return 0;
    if (a === null) return 1;
    if (b === null) return -1;

    // Handle different types
    const typeA = typeof a;
    const typeB = typeof b;

    if (typeA !== typeB) {
      return typeA.localeCompare(typeB);
    }

    // Handle numbers
    if (typeA === 'number') {
      return a - b;
    }

    // Handle strings
    if (typeA === 'string') {
      const strA = caseSensitive ? a : a.toLowerCase();
      const strB = caseSensitive ? b : b.toLowerCase();
      return strA.localeCompare(strB);
    }

    // Handle booleans
    if (typeA === 'boolean') {
      return (a === b) ? 0 : (a ? 1 : -1);
    }

    return 0;
  }, [caseSensitive]);

  // Process input
  const processInput = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setIsValid(null);
      setError(null);
      return;
    }

    try {
      const parsed = JSON.parse(input);
      let result = parsed;

      if (sortKeys || sortArrays) {
        result = sortValue(parsed, sortDirection);
      }

      const formatted = JSON.stringify(result, null, indentSize);
      setOutput(formatted);
      setIsValid(true);
      setError(null);

      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Invalid JSON';
      setOutput('');
      setIsValid(false);
      setError(errorMessage);
    }
  }, [input, sortValue, sortDirection, sortKeys, sortArrays, indentSize, recentInputs, setRecentInputs]);

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied to clipboard",
        description: "Sorted JSON has been copied.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonSorter.copyToClipboard');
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
      link.download = `sorted-json-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Download started",
        description: "Your sorted JSON file is downloading.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonSorter.downloadJson');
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

  // Statistics about sorting
  const sortStats = useMemo(() => {
    if (!output || !input) return null;

    try {
      const inputParsed = JSON.parse(input);
      const outputParsed = JSON.parse(output);
      
      const countKeys = (obj: any): number => {
        if (obj === null || typeof obj !== 'object') return 0;
        if (Array.isArray(obj)) {
          return obj.reduce((sum, item) => sum + countKeys(item), 0);
        }
        const keys = Object.keys(obj);
        return keys.length + keys.reduce((sum, key) => sum + countKeys(obj[key]), 0);
      };

      return {
        inputKeys: countKeys(inputParsed),
        outputKeys: countKeys(outputParsed),
        inputSize: new Blob([input]).size,
        outputSize: new Blob([output]).size,
        sizeDiff: new Blob([output]).size - new Blob([input]).size
      };
    } catch {
      return null;
    }
  }, [input, output]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Sorter</h1>
          <p className="text-sm text-muted-foreground">
            Sort JSON keys and array values with customizable options
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Sorter</Badge>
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
            {isValid ? 'JSON sorted successfully' : `Error - ${error}`}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Input JSON</span>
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
              placeholder="Paste your JSON here to sort..."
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
              <span>Sorted JSON</span>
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
                {output || '// Sorted JSON will appear here'}
              </pre>
            </ScrollArea>
            
            {sortStats && (
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                <div>Input size: {sortStats.inputSize} bytes</div>
                <div>Output size: {sortStats.outputSize} bytes</div>
                <div className={sortStats.sizeDiff > 0 ? 'text-red-500' : 'text-green-500'}>
                  Size change: {sortStats.sizeDiff > 0 ? '+' : ''}{sortStats.sizeDiff} bytes
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowUpDown className="h-5 w-5" />
            Sorting Options
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Sort Direction */}
          <div className="space-y-2">
            <Label>Sort Direction</Label>
            <div className="flex gap-2">
              <Button
                variant={sortDirection === 'asc' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortDirection('asc')}
                className="flex-1 gap-2"
              >
                <ArrowUpAZ className="h-4 w-4" />
                A → Z
              </Button>
              <Button
                variant={sortDirection === 'desc' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortDirection('desc')}
                className="flex-1 gap-2"
              >
                <ArrowDownZA className="h-4 w-4" />
                Z → A
              </Button>
            </div>
          </div>

          {/* Indent Size */}
          <div className="space-y-2">
            <Label htmlFor="indent-size">Indent Size</Label>
            <Input
              id="indent-size"
              type="number"
              min="1"
              max="8"
              value={indentSize}
              onChange={(e) => setIndentSize(parseInt(e.target.value))}
            />
          </div>

          {/* Toggle Options */}
          <div className="flex items-center space-x-2">
            <Switch
              id="sort-keys"
              checked={sortKeys}
              onCheckedChange={setSortKeys}
            />
            <Label htmlFor="sort-keys">Sort Object Keys</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="sort-arrays"
              checked={sortArrays}
              onCheckedChange={setSortArrays}
            />
            <Label htmlFor="sort-arrays">Sort Array Values</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="recursive"
              checked={recursive}
              onCheckedChange={setRecursive}
            />
            <Label htmlFor="recursive">Recursive Sorting</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="case-sensitive"
              checked={caseSensitive}
              onCheckedChange={setCaseSensitive}
            />
            <Label htmlFor="case-sensitive">Case Sensitive</Label>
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
                  zebra: "last",
                  apple: "first",
                  mango: "middle",
                  banana: "second"
                }, null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Unsorted Object
            </Button>
            
            <Button
              onClick={() => {
                setInput(JSON.stringify({
                  users: [
                    { name: "Charlie", age: 35 },
                    { name: "Alice", age: 25 },
                    { name: "Bob", age: 30 }
                  ],
                  metadata: {
                    total: 3,
                    page: 1
                  }
                }, null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Nested Data
            </Button>

            <Button
              onClick={() => {
                setInput(JSON.stringify({
                  "Z-key": 1,
                  "a-key": 2,
                  "M-key": 3,
                  "b-key": 4,
                  "A-key": 5
                }, null, 2));
              }}
              variant="outline"
              className="w-full"
            >
              Load Mixed Case Keys
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>About JSON Sorter</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This tool sorts JSON keys alphabetically and optionally sorts array values. 
            It supports recursive sorting for nested structures, customizable sort direction 
            (ascending/descending), and case-sensitive sorting. Useful for normalizing JSON 
            data for comparison, testing, or improving readability.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonSorter;