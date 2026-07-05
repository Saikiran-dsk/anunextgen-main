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
  Upload, 
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  FileCheck,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface Json5ValidatorProps {
  className?: string;
}

interface ValidationError {
  line: number;
  column: number;
  message: string;
  type: 'error' | 'warning';
  suggestion?: string;
}

interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  stats: {
    lines: number;
    characters: number;
    depth: number;
    keys: number;
    arrays: number;
    objects: number;
  };
}

// Simple JSON5 parser with detailed error reporting
const validateJson5 = (text: string, strictness: 'strict' | 'lax'): ValidationResult => {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];
  
  if (!text.trim()) {
    return {
      isValid: false,
      errors: [{ line: 1, column: 1, message: 'Empty input', type: 'error' }],
      warnings: [],
      stats: { lines: 0, characters: 0, depth: 0, keys: 0, arrays: 0, objects: 0 }
    };
  }

  // Track line numbers for error reporting
  const getLineInfo = (index: number): { line: number; column: number } => {
    const before = text.substring(0, index);
    const lines = before.split('\n');
    return {
      line: lines.length,
      column: lines[lines.length - 1].length + 1
    };
  };

  // Check for common JSON5 issues
  let cleanedText = text;
  
  // Check for unmatched brackets
  const bracketStack: { char: string; line: number; column: number }[] = [];
  const bracketPairs: { [key: string]: string } = { ')': '(', ']': '[', '}': '{' };
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const lineInfo = getLineInfo(i);
    
    if (char === '(' || char === '[' || char === '{') {
      bracketStack.push({ char, ...lineInfo });
    } else if (char === ')' || char === ']' || char === '}') {
      const opening = bracketPairs[char];
      if (bracketStack.length === 0 || bracketStack[bracketStack.length - 1].char !== opening) {
        errors.push({
          ...lineInfo,
          message: `Unexpected '${char}' - no matching opening bracket`,
          type: 'error'
        });
      } else {
        bracketStack.pop();
      }
    }
    
    // Check for string literals (skip validation inside strings)
    if (char === '"' || char === "'") {
      const quote = char;
      i++;
      while (i < text.length && text[i] !== quote) {
        if (text[i] === '\\') i++; // Skip escaped characters
        i++;
      }
    }
  }
  
  // Report unmatched opening brackets
  for (const bracket of bracketStack) {
    errors.push({
      ...bracket,
      message: `Unmatched opening '${bracket.char}' - no closing bracket found`,
      type: 'error'
    });
  }

  // Check for common issues
  // Check for trailing commas (valid in JSON5, but warn in strict mode)
  const trailingCommaRegex = /,(\s*[}\]])/g;
  let match;
  while ((match = trailingCommaRegex.exec(text)) !== null) {
    const lineInfo = getLineInfo(match.index);
    if (strictness === 'strict') {
      warnings.push({
        ...lineInfo,
        message: 'Trailing comma found (valid in JSON5, but may cause issues in strict mode)',
        type: 'warning',
        suggestion: 'Consider removing trailing commas for maximum compatibility'
      });
    }
  }

  // Check for unquoted keys (valid in JSON5)
  const unquotedKeyRegex = /(?<!["'\w])([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*:)/g;
  while ((match = unquotedKeyRegex.exec(text)) !== null) {
    const lineInfo = getLineInfo(match.index);
    if (strictness === 'strict') {
      warnings.push({
        ...lineInfo,
        message: `Unquoted key '${match[1]}' found`,
        type: 'warning',
        suggestion: 'Quote keys for strict JSON compatibility'
      });
    }
  }

  // Check for single-quoted strings (valid in JSON5)
  const singleQuoteRegex = /'[^']*'/g;
  while ((match = singleQuoteRegex.exec(text)) !== null) {
    const lineInfo = getLineInfo(match.index);
    if (strictness === 'strict') {
      warnings.push({
        ...lineInfo,
        message: 'Single-quoted string found',
        type: 'warning',
        suggestion: 'Use double quotes for strict JSON compatibility'
      });
    }
  }

  // Check for comments (valid in JSON5)
  const commentRegex = /(\/\/.*$)|(\/\*[\s\S]*?\*\/)/gm;
  while ((match = commentRegex.exec(text)) !== null) {
    const lineInfo = getLineInfo(match.index);
    if (strictness === 'strict') {
      warnings.push({
        ...lineInfo,
        message: 'Comment found',
        type: 'warning',
        suggestion: 'Remove comments for strict JSON compatibility'
      });
    }
  }

  // Try to parse the JSON5
  let parsed;
  try {
    // Simple JSON5 parsing
    let parseText = text;
    parseText = parseText.replace(/\/\/.*$/gm, '');
    parseText = parseText.replace(/\/\*[\s\S]*?\*\//g, '');
    parseText = parseText.replace(/(\s)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*:)/g, '$1"$2"$3');
    parseText = parseText.replace(/'([^'\\]*(\\.[^'\\]*)*)'/g, '"$1"');
    parseText = parseText.replace(/,(\s*[}\]])/g, '$1');
    parseText = parseText.replace(/0x[0-9a-fA-F]+/g, (m) => String(parseInt(m, 16)));
    parseText = parseText.replace(/\bNaN\b/g, 'null');
    parseText = parseText.replace(/\bInfinity\b/g, 'null');
    parseText = parseText.replace(/\b-Infinity\b/g, 'null');
    parseText = parseText.replace(/\bundefined\b/g, 'null');

    parsed = JSON.parse(parseText);
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : 'Unknown parsing error';
    // Try to extract line number from error message
    const lineMatch = errorMessage.match(/position\s+(\d+)/i);
    let errorLine = 1;
    let errorColumn = 1;
    
    if (lineMatch) {
      const pos = parseInt(lineMatch[1]);
      const lineInfo = getLineInfo(pos);
      errorLine = lineInfo.line;
      errorColumn = lineInfo.column;
    }
    
    errors.push({
      line: errorLine,
      column: errorColumn,
      message: errorMessage,
      type: 'error',
      suggestion: 'Check for syntax errors such as missing commas, brackets, or quotes'
    });
  }

  // Calculate statistics
  const stats = {
    lines: text.split('\n').length,
    characters: text.length,
    depth: 0,
    keys: 0,
    arrays: 0,
    objects: 0
  };

  if (parsed) {
    const calculateStats = (obj: any, depth: number) => {
      stats.depth = Math.max(stats.depth, depth);
      
      if (obj === null || typeof obj !== 'object') return;
      
      if (Array.isArray(obj)) {
        stats.arrays++;
        obj.forEach(item => calculateStats(item, depth + 1));
      } else {
        stats.objects++;
        const keys = Object.keys(obj);
        stats.keys += keys.length;
        keys.forEach(key => calculateStats(obj[key], depth + 1));
      }
    };
    
    calculateStats(parsed, 0);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats
  };
};

const Json5Validator: React.FC<Json5ValidatorProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [strictness, setStrictness] = useState<'strict' | 'lax'>('strict');
  const [showWarnings, setShowWarnings] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'errors' | 'warnings' | 'stats'>('errors');
  
  // Local storage
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json5-validator-recent', []);

  // Validate input
  const validate = useCallback(() => {
    if (!input.trim()) {
      setResult(null);
      return;
    }

    const validationResult = validateJson5(input, strictness);
    setResult(validationResult);

    // Add to recent inputs
    if (!recentInputs.includes(input)) {
      const newRecentInputs = [input, ...recentInputs].slice(0, 10);
      setRecentInputs(newRecentInputs);
    }

    // Show toast notification
    if (validationResult.isValid) {
      toast({
        title: "Validation Successful",
        description: "The JSON5 document is valid.",
      });
    } else {
      toast({
        title: "Validation Failed",
        description: `Found ${validationResult.errors.length} error(s).`,
        variant: "destructive",
      });
    }
  }, [input, strictness, recentInputs, setRecentInputs, toast]);

  // Copy results
  const copyResults = useCallback(async () => {
    if (!result) return;
    
    const text = `Validation Results:
Status: ${result.isValid ? 'VALID' : 'INVALID'}
Errors: ${result.errors.length}
Warnings: ${result.warnings.length}

${result.errors.map(e => `[ERROR] Line ${e.line}, Col ${e.column}: ${e.message}`).join('\n')}
${showWarnings ? result.warnings.map(w => `[WARNING] Line ${w.line}, Col ${w.column}: ${w.message}`).join('\n') : ''}`;

    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: "Validation results have been copied.",
      });
    } catch (error) {
      reportError(error as Error, 'Json5Validator.copyResults');
    }
  }, [result, showWarnings, toast, reportError]);

  // Download results
  const downloadResults = useCallback(() => {
    if (!result) return;
    
    const text = JSON.stringify(result, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `validation-results-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download started",
      description: "Validation results file is downloading.",
    });
  }, [result, toast]);

  // Upload file
  const uploadFile = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInput(content);
      setTimeout(() => validate(), 100);
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [validate]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setResult(null);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => validate(), 100);
  }, [validate]);

  // Auto-validate on input change (debounced)
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (input) {
        validate();
      }
    }, 800);

    return () => clearTimeout(timeoutId);
  }, [input, validate]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON5 Validator</h1>
          <p className="text-sm text-muted-foreground">
            Validate JSON5 documents with comprehensive error reporting
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">JSON5</Badge>
        </div>
      </div>

      {/* Validation Result Banner */}
      {result && (
        <div className={`flex items-center gap-4 p-4 rounded-lg ${
          result.isValid 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          {result.isValid ? (
            <>
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <h3 className="font-semibold text-green-800">Valid JSON5</h3>
                <p className="text-sm text-green-700">
                  The document passed validation with {result.warnings.length} warning(s)
                </p>
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="h-8 w-8 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-800">Invalid JSON5</h3>
                <p className="text-sm text-red-700">
                  Found {result.errors.length} error(s) and {result.warnings.length} warning(s)
                </p>
              </div>
            </>
          )}
          <div className="ml-auto flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyResults}
            >
              <Copy className="h-4 w-4 mr-1" />
              Copy
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadResults}
            >
              <Download className="h-4 w-4 mr-1" />
              Download
            </Button>
          </div>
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
              placeholder="Paste your JSON5 here to validate..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[350px] font-mono text-sm"
            />
            
            <Button onClick={validate} className="w-full">
              <FileCheck className="h-4 w-4 mr-2" />
              Validate JSON5
            </Button>
            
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

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Validation Results</span>
              {result && (
                <div className="flex gap-2">
                  <Badge variant={result.isValid ? 'default' : 'destructive'}>
                    {result.isValid ? 'Valid' : 'Invalid'}
                  </Badge>
                  <Badge variant="outline">{result.errors.length} errors</Badge>
                  <Badge variant="secondary">{result.warnings.length} warnings</Badge>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid grid-cols-3 mb-4">
                    <TabsTrigger value="errors">
                      Errors ({result.errors.length})
                    </TabsTrigger>
                    <TabsTrigger value="warnings">
                      Warnings ({result.warnings.length})
                    </TabsTrigger>
                    <TabsTrigger value="stats">
                      Statistics
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="errors">
                    <ScrollArea className="h-[300px] w-full rounded-md border">
                      {result.errors.length > 0 ? (
                        <div className="divide-y">
                          {result.errors.map((error, index) => (
                            <div key={index} className="p-3 flex items-start gap-3 hover:bg-muted">
                              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Badge variant="destructive" className="text-xs">
                                    Line {error.line}, Col {error.column}
                                  </Badge>
                                </div>
                                <p className="text-sm mt-1">{error.message}</p>
                                {error.suggestion && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    💡 {error.suggestion}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                          <CheckCircle className="h-12 w-12 mb-2 text-green-500" />
                          <p>No errors found!</p>
                        </div>
                      )}
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="warnings">
                    <ScrollArea className="h-[300px] w-full rounded-md border">
                      {result.warnings.length > 0 ? (
                        <div className="divide-y">
                          {result.warnings.map((warning, index) => (
                            <div key={index} className="p-3 flex items-start gap-3 hover:bg-muted">
                              <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary" className="text-xs">
                                    Line {warning.line}, Col {warning.column}
                                  </Badge>
                                </div>
                                <p className="text-sm mt-1">{warning.message}</p>
                                {warning.suggestion && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    💡 {warning.suggestion}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                          <p>No warnings found!</p>
                        </div>
                      )}
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="stats">
                    <div className="space-y-3">
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Total Lines:</span>
                        <span>{result.stats.lines}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Total Characters:</span>
                        <span>{result.stats.characters}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Max Nesting Depth:</span>
                        <span>{result.stats.depth}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Total Keys:</span>
                        <span>{result.stats.keys}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Objects:</span>
                        <span>{result.stats.objects}</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted rounded">
                        <span className="font-medium">Arrays:</span>
                        <span>{result.stats.arrays}</span>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <FileCheck className="h-12 w-12 mb-2 mx-auto" />
                  <p>Enter JSON5 and click Validate</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Options */}
      <Card>
        <CardHeader>
          <CardTitle>Validation Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>Validation Mode</Label>
            <div className="flex gap-2">
              <Button
                variant={strictness === 'strict' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStrictness('strict')}
              >
                Strict (JSON Compatible)
              </Button>
              <Button
                variant={strictness === 'lax' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStrictness('lax')}
              >
                Lax (Full JSON5)
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Strict mode warns about JSON5-specific features that aren't valid in standard JSON.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-warnings"
              checked={showWarnings}
              onCheckedChange={setShowWarnings}
            />
            <Label htmlFor="show-warnings">Show Warnings</Label>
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
  // Valid JSON5 example
  name: "John Doe",
  age: 30,
  email: 'john@example.com',
  hobbies: [
    'reading',
    'coding',
  ],
  address: {
    street: '123 Main St',
    city: 'Anytown',
  },
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Valid JSON5
            </Button>
            
            <Button
              onClick={() => {
                setInput(`{
  // Invalid JSON5 - missing closing bracket
  name: "John Doe",
  age: 30,
  hobbies: [
    'reading',
    'coding',
  
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Invalid JSON5
            </Button>

            <Button
              onClick={() => {
                setInput(`{
  // Standard JSON (strict mode warnings)
  "name": "John Doe",
  "age": 30,
  "hobbies": ["reading", "coding"]
}`);
              }}
              variant="outline"
              className="w-full"
            >
              Load Standard JSON
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            About JSON5 Validation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This validator checks JSON5 documents for syntax errors and provides detailed error 
            reporting with line and column numbers. In strict mode, it also warns about JSON5-specific 
            features (comments, unquoted keys, single quotes, trailing commas) that aren't compatible 
            with standard JSON. The validator handles all JSON5 features including hexadecimal numbers, 
            special numeric values (Infinity, NaN), and undefined.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Json5Validator;