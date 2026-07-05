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
  FileYaml,
  Table,
  Columns,
  List,
  Settings
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonToYamlConverterProps {
  className?: string;
}

interface ConversionStats {
  inputRecords: number;
  outputLines: number;
  estimatedSize: number;
}

const JsonToYamlConverter: React.FC<JsonToYamlConverterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [includeDocumentStart, setIncludeDocumentStart] = useState<boolean>(true);
  const [includeDocumentEnd, setIncludeDocumentEnd] = useState<boolean>(false);
  const [useLiteralStyle, setUseLiteralStyle] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-to-yaml-recent', []);
  const [settings, setSettings] = useLocalStorage('json-to-yaml-settings', {
    indentSize: 2,
    includeDocumentStart: true,
    includeDocumentEnd: false,
    useLiteralStyle: false,
    showPreview: true,
    showStats: true
  });

  // Convert JSON to YAML
  const convertJsonToYaml = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let yaml = '';
      
      // Add document start marker
      if (includeDocumentStart) {
        yaml += '---\n';
      }
      
      // Convert data
      const indent = ' '.repeat(indentSize);
      const convertNode = (data: any, level: number = 0, key?: string): string => {
        let result = '';
        const currentIndent = indent.repeat(level);
        
        if (Array.isArray(data)) {
          if (data.length === 0) {
            result += `${currentIndent}${key ? `${key}: ` : ''}[]\n`;
          } else {
            if (key) {
              result += `${currentIndent}${key}:\n`;
            }
            data.forEach((item, index) => {
              if (typeof item === 'object' && item !== null) {
                result += `${currentIndent}- `;
                result += convertNode(item, level + 1).slice(currentIndent.length + 2);
              } else {
                result += `${currentIndent}- ${formatValue(item)}\n`;
              }
            });
          }
        } else if (typeof data === 'object' && data !== null) {
          if (Object.keys(data).length === 0) {
            result += `${currentIndent}${key ? `${key}: ` : ''}{}\n`;
          } else {
            if (key) {
              result += `${currentIndent}${key}:\n`;
            }
            Object.keys(data).forEach(objKey => {
              const value = data[objKey];
              if (typeof value === 'object' && value !== null) {
                result += convertNode(value, level + 1, objKey);
              } else {
                result += `${currentIndent}${key ? indent : ''}${objKey}: ${formatValue(value)}\n`;
              }
            });
          }
        } else {
          // Simple value
          if (key) {
            result += `${currentIndent}${key}: ${formatValue(data)}\n`;
          } else {
            result += `${currentIndent}${formatValue(data)}\n`;
          }
        }
        
        return result;
      };
      
      // Format value for YAML
      const formatValue = (value: any): string => {
        if (typeof value === 'string') {
          // Handle special cases for YAML
          if (value === 'true' || value === 'false' || value === 'null' || value === 'y' || value === 'n' || value === 'yes' || value === 'no' || value === 'on' || value === 'off') {
            return `"${value}"`;
          }
          if (/^\d+$/.test(value) || /^\d+\.\d+$/.test(value)) {
            return `"${value}"`;
          }
          if (value.includes('\n') && useLiteralStyle) {
            return `|\n${value.split('\n').map(line => `${indent}${line}`).join('\n')}`;
          }
          return `"${value.replace(/"/g, '\\"')}"`;
        } else if (typeof value === 'boolean' || value === null) {
          return String(value);
        } else if (typeof value === 'number') {
          return String(value);
        }
        return String(value);
      };
      
      if (Array.isArray(parsed)) {
        parsed.forEach((item, index) => {
          if (typeof item === 'object' && item !== null) {
            yaml += convertNode(item, 0);
          } else {
            yaml += `- ${formatValue(item)}\n`;
          }
        });
      } else if (typeof parsed === 'object' && parsed !== null) {
        yaml += convertNode(parsed, 0);
      } else {
        // Simple value
        yaml += formatValue(parsed) + '\n';
      }
      
      // Add document end marker
      if (includeDocumentEnd) {
        yaml += '...\n';
      }
      
      // Calculate stats
      const lines = yaml.split('\n').filter(line => line.trim());
      
      const conversionStats: ConversionStats = {
        inputRecords: Array.isArray(parsed) ? parsed.length : 1,
        outputLines: lines.length,
        estimatedSize: yaml.length
      };
      
      setStats(conversionStats);
      
      return yaml;
    } catch (error) {
      reportError(error as Error, 'JsonToYamlConverter.convertJsonToYaml');
      return 'Invalid JSON';
    }
  }, [indentSize, includeDocumentStart, includeDocumentEnd, useLiteralStyle, reportError]);

  // Process conversion
  const processConversion = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const yaml = convertJsonToYaml(input);
    setOutput(yaml);
    
    if (yaml !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON to YAML conversion successful",
        description: `Converted to YAML with ${stats?.outputLines || 0} lines.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Conversion failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, convertJsonToYaml, recentInputs, setRecentInputs, stats?.outputLines, toast]);

  // Copy YAML result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied YAML",
        description: "YAML data has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToYamlConverter.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy YAML data.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download YAML file
  const downloadYaml = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'text/yaml;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `converted-data-${Date.now()}.yaml`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "YAML file downloaded",
        description: "Your YAML file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToYamlConverter.downloadYaml');
      toast({
        title: "Download failed",
        description: "Unable to download YAML file.",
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
      setTimeout(() => processConversion(), 100);
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [processConversion]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setOutput('');
    setStats(null);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processConversion(), 100);
  }, [processConversion]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'indentSize':
        setIndentSize(value);
        break;
      case 'includeDocumentStart':
        setIncludeDocumentStart(value);
        break;
      case 'includeDocumentEnd':
        setIncludeDocumentEnd(value);
        break;
      case 'useLiteralStyle':
        setUseLiteralStyle(value);
        break;
      case 'showPreview':
        setShowPreview(value);
        break;
      case 'showStats':
        setShowStats(value);
        break;
    }
    
    // Re-convert if we have input
    if (input) {
      setTimeout(() => processConversion(), 100);
    }
  }, [setSettings, input, processConversion]);

  // Initialize settings
  React.useEffect(() => {
    setIndentSize(settings.indentSize || 2);
    setIncludeDocumentStart(settings.includeDocumentStart !== false);
    setIncludeDocumentEnd(settings.includeDocumentEnd || false);
    setUseLiteralStyle(settings.useLiteralStyle || false);
    setShowPreview(settings.showPreview !== false);
    setShowStats(settings.showStats !== false);
  }, [settings]);

  // Auto-convert on input change (debounced)
  React.useEffect(() => {
    if (!input.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processConversion();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, processConversion]);

  const hasOutput = output && output !== 'Invalid JSON';
  const hasStats = stats && hasOutput;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON to YAML Converter</h1>
          <p className="text-sm text-muted-foreground">
            Convert JSON data to YAML format with customizable options
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Converter</Badge>
        </div>
      </div>

      {/* Statistics */}
      {hasStats && showStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Conversion Statistics</span>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.inputRecords}</div>
                <div className="text-xs text-blue-600">Input Records</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.outputLines}</div>
                <div className="text-xs text-green-600">YAML Lines</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{(stats.estimatedSize / 1024).toFixed(2)} KB</div>
                <div className="text-xs text-purple-600">Estimated Size</div>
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
                <Label htmlFor="upload-json-yaml" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-yaml"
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
              <span>YAML Output</span>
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
                  onClick={downloadYaml}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download YAML
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px] w-full rounded-md border">
              <pre className="p-4 font-mono text-sm whitespace-pre">
                {output || 'No output yet. Please enter valid JSON in the input field.'}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Conversion Options</CardTitle>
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
              className="text-xs"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-document-start"
              checked={includeDocumentStart}
              onCheckedChange={(checked) => updateSettings('includeDocumentStart', checked)}
            />
            <Label htmlFor="include-document-start">Include Document Start</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-document-end"
              checked={includeDocumentEnd}
              onCheckedChange={(checked) => updateSettings('includeDocumentEnd', checked)}
            />
            <Label htmlFor="include-document-end">Include Document End</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="use-literal-style"
              checked={useLiteralStyle}
              onCheckedChange={(checked) => updateSettings('useLiteralStyle', checked)}
            />
            <Label htmlFor="use-literal-style">Use Literal Style</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-preview"
              checked={showPreview}
              onCheckedChange={(checked) => updateSettings('showPreview', checked)}
            />
            <Label htmlFor="show-preview">Show Preview</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-stats"
              checked={showStats}
              onCheckedChange={(checked) => updateSettings('showStats', checked)}
            />
            <Label htmlFor="show-stats">Show Statistics</Label>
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
                const usersJson = JSON.stringify([
                  { id: 1, name: "John Doe", email: "john@example.com", age: 30 },
                  { id: 2, name: "Jane Smith", email: "jane@example.com", age: 25 },
                  { id: 3, name: "Bob Johnson", email: "bob@example.com", age: 35 }
                ], null, 2);
                setInput(usersJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Table className="h-4 w-4" />
              Load User Data
            </Button>
            
            <Button
              onClick={() => {
                const configJson = JSON.stringify({
                  app: {
                    name: "MyApp",
                    version: "1.0.0",
                    debug: true,
                    database: {
                      host: "localhost",
                      port: 5432,
                      ssl: true
                    }
                  },
                  features: {
                    darkMode: true,
                    notifications: {
                      email: true,
                      push: false,
                      sms: null
                    }
                  }
                }, null, 2);
                setInput(configJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Columns className="h-4 w-4" />
              Load Config Data
            </Button>

            <Button
              onClick={() => {
                const nestedJson = JSON.stringify({
                  metadata: {
                    created: "2023-01-01",
                    version: "1.0",
                    author: "Developer"
                  },
                  data: {
                    users: [
                      { id: 1, name: "John" },
                      { id: 2, name: "Jane" }
                    ],
                    settings: {
                      theme: "dark",
                      language: "en",
                      notifications: true
                    }
                  }
                }, null, 2);
                setInput(nestedJson);
              }}
              variant="outline"
              className="w-full"
            >
              <List className="h-4 w-4" />
              Load Nested Data
            </Button>

            <Button
              onClick={() => {
                const simpleJson = JSON.stringify({
                  name: "John Doe",
                  age: 30,
                  email: "john@example.com",
                  active: true,
                  hobbies: ["reading", "coding", "gaming"]
                }, null, 2);
                setInput(simpleJson);
              }}
              variant="outline"
              className="w-full"
            >
              <FileJson className="h-4 w-4" />
              Load Simple JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonToYamlConverter;