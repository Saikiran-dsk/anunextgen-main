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
  Compress,
  Expand,
  BarChart3,
  Ruler
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonMinifierProps {
  className?: string;
}

interface MinificationStats {
  originalSize: number;
  minifiedSize: number;
  compressionRatio: number;
  charactersRemoved: number;
  percentageSaved: number;
}

const JsonMinifier: React.FC<JsonMinifierProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<MinificationStats | null>(null);
  const [showStats, setShowStats] = useState<boolean>(true);
  const [preserveOrder, setPreserveOrder] = useState<boolean>(true);
  const [removeWhitespace, setRemoveWhitespace] = useState<boolean>(true);
  const [removeComments, setRemoveComments] = useState<boolean>(true);
  const [compactArrays, setCompactArrays] = useState<boolean>(false);
  const [showDiff, setShowDiff] = useState<boolean>(false);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-minifier-recent', []);
  const [settings, setSettings] = useLocalStorage('json-minifier-settings', {
    showStats: true,
    preserveOrder: true,
    removeWhitespace: true,
    removeComments: true,
    compactArrays: false,
    showDiff: false
  });

  // Calculate statistics
  const calculateStats = useCallback((original: string, minified: string): MinificationStats => {
    const originalSize = original.length;
    const minifiedSize = minified.length;
    const charactersRemoved = originalSize - minifiedSize;
    const compressionRatio = minifiedSize / originalSize;
    const percentageSaved = ((charactersRemoved / originalSize) * 100);

    return {
      originalSize,
      minifiedSize,
      compressionRatio,
      charactersRemoved,
      percentageSaved
    };
  }, []);

  // Minify JSON function
  const minifyJson = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      
      // Custom minification logic
      let minified = JSON.stringify(parsed);
      
      // Additional optimizations
      if (removeWhitespace) {
        // Remove extra whitespace
        minified = minified.replace(/\s+/g, ' ');
      }
      
      if (compactArrays) {
        // Compact single-line arrays
        minified = minified.replace(/(\[[^\[\]]*\])/g, (match) => {
          return match.replace(/\s+/g, ' ').trim();
        });
      }
      
      return minified;
    } catch (error) {
      reportError(error as Error, 'JsonMinifier.minifyJson');
      return 'Invalid JSON';
    }
  }, [removeWhitespace, compactArrays, reportError]);

  // Process minification
  const processMinification = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const minified = minifyJson(input);
    setOutput(minified);
    
    if (minified !== 'Invalid JSON') {
      const statistics = calculateStats(input, minified);
      setStats(statistics);
      
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON minified successfully",
        description: `Compressed from ${input.length} to ${minified.length} characters.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Minification failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, minifyJson, calculateStats, recentInputs, setRecentInputs, toast]);

  // Copy minified result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied minified JSON",
        description: "Minified JSON has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonMinifier.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy minified JSON.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download minified JSON
  const downloadMinified = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `minified-json-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Minified JSON downloaded",
        description: "Your minified JSON file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonMinifier.downloadMinified');
      toast({
        title: "Download failed",
        description: "Unable to download minified JSON.",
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
      setTimeout(() => processMinification(), 100);
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [processMinification]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setOutput('');
    setStats(null);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processMinification(), 100);
  }, [processMinification]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'showStats':
        setShowStats(value);
        break;
      case 'preserveOrder':
        setPreserveOrder(value);
        break;
      case 'removeWhitespace':
        setRemoveWhitespace(value);
        break;
      case 'removeComments':
        setRemoveComments(value);
        break;
      case 'compactArrays':
        setCompactArrays(value);
        break;
      case 'showDiff':
        setShowDiff(value);
        break;
    }
    
    // Re-minify if we have input
    if (input) {
      setTimeout(() => processMinification(), 100);
    }
  }, [setSettings, input, processMinification]);

  // Initialize settings
  React.useEffect(() => {
    setShowStats(settings.showStats !== false);
    setPreserveOrder(settings.preserveOrder !== false);
    setRemoveWhitespace(settings.removeWhitespace !== false);
    setRemoveComments(settings.removeComments !== false);
    setCompactArrays(settings.compactArrays || false);
    setShowDiff(settings.showDiff || false);
  }, [settings]);

  // Auto-minify on input change (debounced)
  React.useEffect(() => {
    if (!input.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processMinification();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, processMinification]);

  const hasOutput = output && output !== 'Invalid JSON';
  const hasStats = stats && hasOutput;

  // Calculate compression percentage for visual indicator
  const compressionPercentage = hasStats ? stats.percentageSaved : 0;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Minifier</h1>
          <p className="text-sm text-muted-foreground">
            Compress JSON by removing whitespace and optimizing structure
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Minifier</Badge>
        </div>
      </div>

      {/* Statistics */}
      {hasStats && showStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Compression Statistics</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowStats(!showStats)}
                  className="gap-2 text-xs"
                >
                  {showStats ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {showStats ? 'Hide' : 'Show'} Stats
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.originalSize.toLocaleString()}</div>
                <div className="text-xs text-blue-600">Original Size</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.minifiedSize.toLocaleString()}</div>
                <div className="text-xs text-green-600">Minified Size</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{stats.charactersRemoved.toLocaleString()}</div>
                <div className="text-xs text-purple-600">Characters Removed</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats.percentageSaved.toFixed(2)}%</div>
                <div className="text-xs text-orange-600">Space Saved</div>
              </div>
              
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{(stats.compressionRatio * 100).toFixed(2)}%</div>
                <div className="text-xs text-red-600">Compression Ratio</div>
              </div>
            </div>
            
            {/* Visual compression indicator */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Compression Progress</span>
                <span>{compressionPercentage.toFixed(2)}% saved</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-green-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(compressionPercentage, 100)}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Original JSON</span>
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
                <Label htmlFor="upload-json-minifier" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-minifier"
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
              className="min-h-[250px] font-mono text-sm"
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
              <span>Minified JSON</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyResult}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadMinified}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px] w-full rounded-md border">
              <pre className="p-4 font-mono text-sm whitespace-pre-wrap">
                {output || 'No output yet. Please enter valid JSON in the input field.'}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Minification Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="preserve-order"
              checked={preserveOrder}
              onCheckedChange={(checked) => updateSettings('preserveOrder', checked)}
            />
            <Label htmlFor="preserve-order">Preserve Key Order</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="remove-whitespace"
              checked={removeWhitespace}
              onCheckedChange={(checked) => updateSettings('removeWhitespace', checked)}
            />
            <Label htmlFor="remove-whitespace">Remove Whitespace</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="remove-comments"
              checked={removeComments}
              onCheckedChange={(checked) => updateSettings('removeComments', checked)}
            />
            <Label htmlFor="remove-comments">Remove Comments</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="compact-arrays"
              checked={compactArrays}
              onCheckedChange={(checked) => updateSettings('compactArrays', checked)}
            />
            <Label htmlFor="compact-arrays">Compact Arrays</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-stats"
              checked={showStats}
              onCheckedChange={(checked) => updateSettings('showStats', checked)}
            />
            <Label htmlFor="show-stats">Show Statistics</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-diff"
              checked={showDiff}
              onCheckedChange={(checked) => updateSettings('showDiff', checked)}
            />
            <Label htmlFor="show-diff">Show Diff</Label>
          </div>
        </CardContent>
      </Card>

      {/* Diff View */}
      {showDiff && hasOutput && (
        <Card>
          <CardHeader>
            <CardTitle>Before & After Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-semibold mb-2 block">Original (Size: {input.length})</Label>
                <ScrollArea className="h-[200px] w-full rounded-md border">
                  <pre className="p-4 font-mono text-sm bg-gray-50">
                    {input}
                  </pre>
                </ScrollArea>
              </div>
              <div>
                <Label className="text-sm font-semibold mb-2 block">Minified (Size: {output.length})</Label>
                <ScrollArea className="h-[200px] w-full rounded-md border">
                  <pre className="p-4 font-mono text-sm bg-green-50">
                    {output}
                  </pre>
                </ScrollArea>
              </div>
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button
              onClick={() => {
                const formattedJson = JSON.stringify({
                  name: "John Doe",
                  age: 30,
                  email: "john@example.com",
                  address: {
                    street: "123 Main St",
                    city: "Anytown",
                    country: "USA"
                  },
                  hobbies: ["reading", "coding", "gaming"],
                  metadata: {
                    created: new Date().toISOString(),
                    active: true,
                    score: 95.5
                  }
                }, null, 2);
                setInput(formattedJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Expand className="h-4 w-4" />
              Load Formatted JSON
            </Button>
            
            <Button
              onClick={() => {
                const minifiedJson = '{"name":"John","age":30,"email":"john@example.com","address":{"street":"123 Main St","city":"Anytown","country":"USA"},"hobbies":["reading","coding","gaming"],"metadata":{"created":"2023-01-01T00:00:00.000Z","active":true,"score":95.5}}';
                setInput(minifiedJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Compress className="h-4 w-4" />
              Load Already Minified
            </Button>

            <Button
              onClick={() => {
                const largeJson = JSON.stringify({
                  users: Array.from({ length: 100 }, (_, i) => ({
                    id: i + 1,
                    name: `User ${i + 1}`,
                    email: `user${i + 1}@example.com`,
                    profile: {
                      bio: `This is user ${i + 1}'s bio with some detailed information about their interests and preferences.`,
                      settings: {
                        theme: i % 3 === 0 ? 'dark' : i % 3 === 1 ? 'light' : 'system',
                        notifications: Math.random() > 0.5,
                        language: ['en', 'es', 'fr'][i % 3],
                        timezone: ['UTC', 'EST', 'PST'][i % 3]
                      }
                    }
                  }))
                }, null, 2);
                setInput(largeJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Database className="h-4 w-4" />
              Load Large JSON
            </Button>

            <Button
              onClick={() => {
                const nestedJson = JSON.stringify({
                  config: {
                    app: {
                      name: "MyApp",
                      version: "1.0.0",
                      features: {
                        darkMode: true,
                        notifications: {
                          email: true,
                          push: false,
                          sms: null
                        },
                        analytics: {
                          enabled: true,
                          trackingId: "UA-123456789-1"
                        }
                      }
                    },
                    database: {
                      host: "localhost",
                      port: 5432,
                      ssl: true,
                      tables: ["users", "posts", "comments", "tags", "categories"]
                    },
                    api: {
                      endpoints: {
                        users: "/api/v1/users",
                        posts: "/api/v1/posts",
                        comments: "/api/v1/comments"
                      },
                      rateLimit: {
                        requests: 1000,
                        window: 60000
                      }
                    }
                  }
                }, null, 2);
                setInput(nestedJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Code className="h-4 w-4" />
              Load Nested JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonMinifier;