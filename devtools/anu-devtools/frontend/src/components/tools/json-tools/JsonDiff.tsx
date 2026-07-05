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
  GitCompare,
  GitBranch,
  Plus,
  Minus,
  Edit3,
  List
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonDiffProps {
  className?: string;
}

interface DiffResult {
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  path: string;
  oldValue?: any;
  newValue?: any;
  children?: DiffResult[];
}

interface DiffStats {
  totalChanges: number;
  added: number;
  removed: number;
  modified: number;
  unchanged: number;
}

const JsonDiff: React.FC<JsonDiffProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [json1, setJson1] = useState<string>('');
  const [json2, setJson2] = useState<string>('');
  const [diffResult, setDiffResult] = useState<DiffResult[]>([]);
  const [stats, setStats] = useState<DiffStats | null>(null);
  const [showUnchanged, setShowUnchanged] = useState<boolean>(false);
  const [showInline, setShowInline] = useState<boolean>(false);
  const [groupByType, setGroupByType] = useState<boolean>(false);
  const [showPaths, setShowPaths] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentJson1, setRecentJson1] = useLocalStorage<string[]>('json-diff-json1-recent', []);
  const [recentJson2, setRecentJson2] = useLocalStorage<string[]>('json-diff-json2-recent', []);
  const [settings, setSettings] = useLocalStorage('json-diff-settings', {
    showUnchanged: false,
    showInline: false,
    groupByType: false,
    showPaths: true
  });

  // Deep compare function
  const deepCompare = useCallback((obj1: any, obj2: any, path = '$'): DiffResult[] => {
    const results: DiffResult[] = [];
    
    // Handle different types
    if (typeof obj1 !== typeof obj2) {
      results.push({
        type: 'modified',
        path,
        oldValue: obj1,
        newValue: obj2
      });
      return results;
    }
    
    // Handle primitives
    if (obj1 === null || obj2 === null || typeof obj1 !== 'object') {
      if (obj1 !== obj2) {
        results.push({
          type: obj1 === undefined ? 'added' : obj2 === undefined ? 'removed' : 'modified',
          path,
          oldValue: obj1,
          newValue: obj2
        });
      } else {
        results.push({
          type: 'unchanged',
          path,
          oldValue: obj1,
          newValue: obj2
        });
      }
      return results;
    }
    
    // Handle arrays
    if (Array.isArray(obj1) && Array.isArray(obj2)) {
      const maxLength = Math.max(obj1.length, obj2.length);
      
      for (let i = 0; i < maxLength; i++) {
        const pathIndex = `${path}[${i}]`;
        
        if (i >= obj1.length) {
          results.push({
            type: 'added',
            path: pathIndex,
            newValue: obj2[i]
          });
        } else if (i >= obj2.length) {
          results.push({
            type: 'removed',
            path: pathIndex,
            oldValue: obj1[i]
          });
        } else {
          results.push(...deepCompare(obj1[i], obj2[i], pathIndex));
        }
      }
      return results;
    }
    
    // Handle objects
    const allKeys = new Set([...Object.keys(obj1 || {}), ...Object.keys(obj2 || {})]);
    
    for (const key of allKeys) {
      const newPath = `${path}.${key}`;
      
      if (!(key in (obj1 || {}))) {
        results.push({
          type: 'added',
          path: newPath,
          newValue: obj2[key]
        });
      } else if (!(key in (obj2 || {}))) {
        results.push({
          type: 'removed',
          path: newPath,
          oldValue: obj1[key]
        });
      } else {
        results.push(...deepCompare(obj1[key], obj2[key], newPath));
      }
    }
    
    return results;
  }, []);

  // Process diff
  const processDiff = useCallback(() => {
    if (!json1.trim() || !json2.trim()) {
      setDiffResult([]);
      setStats(null);
      return;
    }

    try {
      const parsed1 = JSON.parse(json1);
      const parsed2 = JSON.parse(json2);
      
      const results = deepCompare(parsed1, parsed2);
      setDiffResult(results);
      
      // Calculate stats
      const stats: DiffStats = {
        totalChanges: results.length,
        added: results.filter(r => r.type === 'added').length,
        removed: results.filter(r => r.type === 'removed').length,
        modified: results.filter(r => r.type === 'modified').length,
        unchanged: results.filter(r => r.type === 'unchanged').length
      };
      
      setStats(stats);
      
      // Add to recent inputs
      if (!recentJson1.includes(json1)) {
        const newRecentJson1 = [json1, ...recentJson1].slice(0, 10);
        setRecentJson1(newRecentJson1);
      }
      
      if (!recentJson2.includes(json2)) {
        const newRecentJson2 = [json2, ...recentJson2].slice(0, 10);
        setRecentJson2(newRecentJson2);
      }
      
      toast({
        title: "JSON diff completed",
        description: `Found ${stats.totalChanges} differences: ${stats.added} added, ${stats.removed} removed, ${stats.modified} modified.`,
      });
    } catch (error) {
      reportError(error as Error, 'JsonDiff.processDiff');
      setDiffResult([]);
      setStats(null);
      toast({
        title: "Diff failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [json1, json2, deepCompare, recentJson1, setRecentJson1, recentJson2, setRecentJson2, toast, reportError]);

  // Copy diff result
  const copyResult = useCallback(async () => {
    if (!diffResult.length) return;
    try {
      const resultText = JSON.stringify(diffResult, null, 2);
      await navigator.clipboard.writeText(resultText);
      toast({
        title: "Copied diff result",
        description: "Diff details have been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonDiff.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy diff result.",
        variant: "destructive",
      });
    }
  }, [diffResult, toast, reportError]);

  // Download diff report
  const downloadReport = useCallback(() => {
    if (!diffResult.length) return;
    try {
      const report = {
        timestamp: new Date().toISOString(),
        json1,
        json2,
        diff: diffResult,
        stats
      };
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `json-diff-report-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Diff report downloaded",
        description: "Your diff report is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonDiff.downloadReport');
      toast({
        title: "Download failed",
        description: "Unable to download diff report.",
        variant: "destructive",
      });
    }
  }, [diffResult, json1, json2, stats, toast, reportError]);

  // Upload JSON files
  const uploadJson1 = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setJson1(content);
      if (json2.trim()) {
        setTimeout(() => processDiff(), 100);
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [json2, processDiff]);

  const uploadJson2 = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setJson2(content);
      if (json1.trim()) {
        setTimeout(() => processDiff(), 100);
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [json1, processDiff]);

  // Clear all
  const clearAll = useCallback(() => {
    setJson1('');
    setJson2('');
    setDiffResult([]);
    setStats(null);
  }, []);

  // Load recent inputs
  const loadRecentJson1 = useCallback((recentInput: string) => {
    setJson1(recentInput);
    if (json2.trim()) {
      setTimeout(() => processDiff(), 100);
    }
  }, [json2, processDiff]);

  const loadRecentJson2 = useCallback((recentInput: string) => {
    setJson2(recentInput);
    if (json1.trim()) {
      setTimeout(() => processDiff(), 100);
    }
  }, [json1, processDiff]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'showUnchanged':
        setShowUnchanged(value);
        break;
      case 'showInline':
        setShowInline(value);
        break;
      case 'groupByType':
        setGroupByType(value);
        break;
      case 'showPaths':
        setShowPaths(value);
        break;
    }
  }, [setSettings]);

  // Initialize settings
  React.useEffect(() => {
    setShowUnchanged(settings.showUnchanged || false);
    setShowInline(settings.showInline || false);
    setGroupByType(settings.groupByType || false);
    setShowPaths(settings.showPaths !== false);
  }, [settings]);

  // Auto-diff on input change (debounced)
  React.useEffect(() => {
    if (!json1.trim() || !json2.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processDiff();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [json1, json2, processDiff]);

  const hasDiff = diffResult.length > 0;
  const filteredResults = useMemo(() => {
    if (!hasDiff) return [];
    
    let results = diffResult;
    
    // Filter unchanged if not showing
    if (!showUnchanged) {
      results = results.filter(r => r.type !== 'unchanged');
    }
    
    return results;
  }, [diffResult, showUnchanged, hasDiff]);

  const groupedResults = useMemo(() => {
    if (!groupByType || !hasDiff) return null;
    
    return {
      added: filteredResults.filter(r => r.type === 'added'),
      removed: filteredResults.filter(r => r.type === 'removed'),
      modified: filteredResults.filter(r => r.type === 'modified'),
      unchanged: filteredResults.filter(r => r.type === 'unchanged')
    };
  }, [groupByType, filteredResults, hasDiff]);

  // Render diff item
  const renderDiffItem = useCallback((item: DiffResult, index: number) => {
    const getIcon = () => {
      switch (item.type) {
        case 'added': return <Plus className="h-4 w-4 text-green-600" />;
        case 'removed': return <Minus className="h-4 w-4 text-red-600" />;
        case 'modified': return <Edit3 className="h-4 w-4 text-blue-600" />;
        case 'unchanged': return <CheckCircle className="h-4 w-4 text-gray-600" />;
        default: return null;
      }
    };

    const getBadgeVariant = () => {
      switch (item.type) {
        case 'added': return 'success';
        case 'removed': return 'destructive';
        case 'modified': return 'default';
        case 'unchanged': return 'secondary';
        default: return 'default';
      }
    };

    return (
      <div key={index} className="flex items-center gap-3 p-3 border-b border-gray-200 last:border-b-0">
        <div className="flex-shrink-0">{getIcon()}</div>
        
        {showPaths && (
          <div className="flex-1">
            <div className="text-xs text-gray-600 font-mono mb-1">{item.path}</div>
            {item.type === 'added' && (
              <div className="text-sm font-mono bg-green-50 border border-green-200 p-2 rounded">
                + {String(item.newValue)}
              </div>
            )}
            {item.type === 'removed' && (
              <div className="text-sm font-mono bg-red-50 border border-red-200 p-2 rounded">
                - {String(item.oldValue)}
              </div>
            )}
            {item.type === 'modified' && (
              <div className="space-y-1">
                <div className="text-sm font-mono bg-red-50 border border-red-200 p-2 rounded">
                  - {String(item.oldValue)}
                </div>
                <div className="text-sm font-mono bg-green-50 border border-green-200 p-2 rounded">
                  + {String(item.newValue)}
                </div>
              </div>
            )}
            {item.type === 'unchanged' && (
              <div className="text-sm font-mono bg-gray-50 border border-gray-200 p-2 rounded">
                = {String(item.newValue)}
              </div>
            )}
          </div>
        )}
        
        <Badge variant={getBadgeVariant()} className="text-xs whitespace-nowrap">
          {item.type.toUpperCase()}
        </Badge>
      </div>
    );
  }, [showPaths]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Diff</h1>
          <p className="text-sm text-muted-foreground">
            Compare two JSON objects and visualize differences
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Diff</Badge>
        </div>
      </div>

      {/* Statistics */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Diff Statistics</span>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-xs">
                  Total: {stats.totalChanges}
                </Badge>
                <Badge variant="default" className="text-xs bg-green-100 text-green-800 border-green-200">
                  Added: {stats.added}
                </Badge>
                <Badge variant="default" className="text-xs bg-red-100 text-red-800 border-red-200">
                  Removed: {stats.removed}
                </Badge>
                <Badge variant="default" className="text-xs bg-blue-100 text-blue-800 border-blue-200">
                  Modified: {stats.modified}
                </Badge>
                {stats.unchanged > 0 && (
                  <Badge variant="default" className="text-xs bg-gray-100 text-gray-800 border-gray-200">
                    Unchanged: {stats.unchanged}
                  </Badge>
                )}
              </div>
            </CardTitle>
          </CardHeader>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* JSON 1 Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON 1 (Original)</span>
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
                <Label htmlFor="upload-json1-diff" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json1-diff"
                    type="file"
                    accept=".json,.txt"
                    onChange={uploadJson1}
                    className="hidden"
                  />
                </Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your first JSON here..."
              value={json1}
              onChange={(e) => setJson1(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
            />
            
            {/* Recent Inputs */}
            {recentJson1.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Recent JSON 1</Label>
                <div className="flex flex-wrap gap-2">
                  {recentJson1.map((recentInput, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => loadRecentJson1(recentInput)}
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

        {/* JSON 2 Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON 2 (Modified)</span>
              <div className="flex gap-2">
                <Label htmlFor="upload-json2-diff" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json2-diff"
                    type="file"
                    accept=".json,.txt"
                    onChange={uploadJson2}
                    className="hidden"
                  />
                </Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your second JSON here..."
              value={json2}
              onChange={(e) => setJson2(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
            />
            
            {/* Recent Inputs */}
            {recentJson2.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Recent JSON 2</Label>
                <div className="flex flex-wrap gap-2">
                  {recentJson2.map((recentInput, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => loadRecentJson2(recentInput)}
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
      </div>

      {/* Diff Results */}
      {hasDiff && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Diff Results ({filteredResults.length})</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyResult}
                  className="gap-2 text-xs"
                >
                  <Copy className="h-3 w-3" />
                  Copy Result
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadReport}
                  className="gap-2 text-xs"
                >
                  <Download className="h-3 w-3" />
                  Download Report
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Grouped view */}
              {groupByType && groupedResults && (
                <div className="space-y-6">
                  {groupedResults.added.length > 0 && (
                    <div>
                      <Label className="text-sm font-semibold mb-2 block text-green-600">Added ({groupedResults.added.length})</Label>
                      <div className="space-y-2">
                        {groupedResults.added.map((item, index) => renderDiffItem(item, index))}
                      </div>
                    </div>
                  )}
                  
                  {groupedResults.removed.length > 0 && (
                    <div>
                      <Label className="text-sm font-semibold mb-2 block text-red-600">Removed ({groupedResults.removed.length})</Label>
                      <div className="space-y-2">
                        {groupedResults.removed.map((item, index) => renderDiffItem(item, index))}
                      </div>
                    </div>
                  )}
                  
                  {groupedResults.modified.length > 0 && (
                    <div>
                      <Label className="text-sm font-semibold mb-2 block text-blue-600">Modified ({groupedResults.modified.length})</Label>
                      <div className="space-y-2">
                        {groupedResults.modified.map((item, index) => renderDiffItem(item, index))}
                      </div>
                    </div>
                  )}
                  
                  {showUnchanged && groupedResults.unchanged.length > 0 && (
                    <div>
                      <Label className="text-sm font-semibold mb-2 block text-gray-600">Unchanged ({groupedResults.unchanged.length})</Label>
                      <div className="space-y-2">
                        {groupedResults.unchanged.map((item, index) => renderDiffItem(item, index))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* Flat view */}
              {!groupByType && (
                <ScrollArea className="h-[400px] w-full rounded-md border">
                  <div className="p-4">
                    {filteredResults.map((item, index) => renderDiffItem(item, index))}
                  </div>
                </ScrollArea>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Diff Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="show-unchanged"
              checked={showUnchanged}
              onCheckedChange={(checked) => updateSettings('showUnchanged', checked)}
            />
            <Label htmlFor="show-unchanged">Show Unchanged</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-inline"
              checked={showInline}
              onCheckedChange={(checked) => updateSettings('showInline', checked)}
            />
            <Label htmlFor="show-inline">Show Inline</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="group-by-type"
              checked={groupByType}
              onCheckedChange={(checked) => updateSettings('groupByType', checked)}
            />
            <Label htmlFor="group-by-type">Group by Type</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-paths"
              checked={showPaths}
              onCheckedChange={(checked) => updateSettings('showPaths', checked)}
            />
            <Label htmlFor="show-paths">Show Paths</Label>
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
                const json1 = JSON.stringify({
                  name: "John Doe",
                  age: 30,
                  email: "john@example.com",
                  active: true
                }, null, 2);
                
                const json2 = JSON.stringify({
                  name: "John Smith",
                  age: 31,
                  email: "john.smith@example.com",
                  active: true,
                  department: "Engineering"
                }, null, 2);
                
                setJson1(json1);
                setJson2(json2);
              }}
              variant="outline"
              className="w-full"
            >
              <Edit3 className="h-4 w-4" />
              Load Modified User
            </Button>
            
            <Button
              onClick={() => {
                const json1 = JSON.stringify([
                  { id: 1, name: "Item 1" },
                  { id: 2, name: "Item 2" }
                ], null, 2);
                
                const json2 = JSON.stringify([
                  { id: 1, name: "Item 1" },
                  { id: 2, name: "Item 2 Updated" },
                  { id: 3, name: "Item 3 New" }
                ], null, 2);
                
                setJson1(json1);
                setJson2(json2);
              }}
              variant="outline"
              className="w-full"
            >
              <Plus className="h-4 w-4" />
              Load Modified Array
            </Button>

            <Button
              onClick={() => {
                const json1 = JSON.stringify({
                  config: {
                    theme: "dark",
                    language: "en",
                    notifications: true
                  }
                }, null, 2);
                
                const json2 = JSON.stringify({
                  config: {
                    theme: "light",
                    language: "es",
                    notifications: false,
                    analytics: true
                  }
                }, null, 2);
                
                setJson1(json1);
                setJson2(json2);
              }}
              variant="outline"
              className="w-full"
            >
              <GitCompare className="h-4 w-4" />
              Load Config Changes
            </Button>

            <Button
              onClick={() => {
                const json1 = JSON.stringify({
                  users: [
                    { id: 1, name: "John" },
                    { id: 2, name: "Jane" }
                  ]
                }, null, 2);
                
                const json2 = JSON.stringify({
                  users: [
                    { id: 1, name: "John" }
                  ],
                  metadata: { total: 1 }
                }, null, 2);
                
                setJson1(json1);
                setJson2(json2);
              }}
              variant="outline"
              className="w-full"
            >
              <Minus className="h-4 w-4" />
              Load Removed Items
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonDiff;