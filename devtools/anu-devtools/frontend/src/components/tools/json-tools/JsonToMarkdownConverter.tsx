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
  FileText as FileMarkdown,
  Table,
  Columns,
  List,
  Settings,
  Target,
  Zap,
  DatabaseZap,
  Monitor,
  FileCode
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonToMarkdownConverterProps {
  className?: string;
}

interface ConversionStats {
  inputRecords: number;
  outputLines: number;
  estimatedSize: number;
  markdownType: string;
}

const JsonToMarkdownConverter: React.FC<JsonToMarkdownConverterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [markdownType, setMarkdownType] = useState<string>('table');
  const [includeHeaders, setIncludeHeaders] = useState<boolean>(true);
  const [includeTitle, setIncludeTitle] = useState<boolean>(true);
  const [titleText, setTitleText] = useState<string>('JSON Data');
  const [includeCodeBlock, setIncludeCodeBlock] = useState<boolean>(true);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-to-markdown-recent', []);
  const [settings, setSettings] = useLocalStorage('json-to-markdown-settings', {
    markdownType: 'table',
    includeHeaders: true,
    includeTitle: true,
    titleText: 'JSON Data',
    includeCodeBlock: true,
    showPreview: true,
    showStats: true
  });

  // Convert JSON to Markdown Table
  const convertToTable = useCallback((data: any[]): string => {
    if (data.length === 0) return '# No Data Available\n\nNo data to display.';
    
    // Get all unique columns
    const allColumns = new Set<string>();
    data.forEach(item => {
      if (typeof item === 'object' && item !== null) {
        Object.keys(item).forEach(key => allColumns.add(key));
      }
    });
    
    const columns = Array.from(allColumns);
    
    let markdown = '';
    
    // Add headers
    if (includeHeaders) {
      markdown += '| ' + columns.join(' | ') + ' |\n';
      markdown += '| ' + columns.map(() => '---').join(' | ') + ' |\n';
    }
    
    // Add data rows
    data.forEach(item => {
      const row = columns.map(column => {
        const value = item[column];
        return value === null || value === undefined ? '' : String(value);
      });
      markdown += '| ' + row.join(' | ') + ' |\n';
    });
    
    return markdown;
  }, [includeHeaders]);

  // Convert JSON to Markdown List
  const convertToList = useCallback((data: any[]): string => {
    if (data.length === 0) return '# No Data Available\n\nNo data to display.';
    
    let markdown = '';
    
    data.forEach((item, index) => {
      markdown += `## Item ${index + 1}\n\n`;
      
      if (typeof item === 'object' && item !== null) {
        Object.keys(item).forEach(key => {
          const value = item[key];
          const displayValue = value === null || value === undefined ? '' : String(value);
          markdown += `**${key}:** ${displayValue}\n\n`;
        });
      } else {
        markdown += `${String(item)}\n\n`;
      }
    });
    
    return markdown;
  }, []);

  // Convert JSON to Markdown Cards
  const convertToCards = useCallback((data: any[]): string => {
    if (data.length === 0) return '# No Data Available\n\nNo data to display.';
    
    let markdown = '';
    
    data.forEach((item, index) => {
      markdown += `### Card ${index + 1}\n\n`;
      markdown += '```json\n';
      markdown += JSON.stringify(item, null, 2);
      markdown += '\n```\n\n';
    });
    
    return markdown;
  }, []);

  // Convert JSON to Markdown Code Block
  const convertToCodeBlock = useCallback((data: any[]): string => {
    let markdown = '```json\n';
    markdown += JSON.stringify(data, null, 2);
    markdown += '\n```';
    
    return markdown;
  }, []);

  // Convert JSON to Markdown
  const convertJsonToMarkdown = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let markdown = '';
      
      // Handle arrays
      const data = Array.isArray(parsed) ? parsed : [parsed];
      
      if (data.length === 0) {
        return '# No Data Available\n\nNo data to display.';
      }
      
      // Add title
      if (includeTitle) {
        markdown += `# ${titleText}\n\n`;
      }
      
      // Generate content based on type
      let content = '';
      switch (markdownType) {
        case 'table':
          content = convertToTable(data);
          break;
        case 'list':
          content = convertToList(data);
          break;
        case 'cards':
          content = convertToCards(data);
          break;
        case 'code':
          content = convertToCodeBlock(data);
          break;
        default:
          content = convertToTable(data);
      }
      
      markdown += content;
      
      // Add code block if requested
      if (includeCodeBlock && markdownType !== 'code') {
        markdown += '\n\n## Raw JSON\n\n';
        markdown += '```json\n';
        markdown += JSON.stringify(data, null, 2);
        markdown += '\n```';
      }
      
      // Calculate stats
      const conversionStats: ConversionStats = {
        inputRecords: data.length,
        outputLines: markdown.split('\n').length,
        estimatedSize: markdown.length,
        markdownType
      };
      
      setStats(conversionStats);
      
      return markdown;
    } catch (error) {
      reportError(error as Error, 'JsonToMarkdownConverter.convertJsonToMarkdown');
      return 'Invalid JSON';
    }
  }, [markdownType, includeTitle, titleText, includeCodeBlock, convertToTable, convertToList, convertToCards, convertToCodeBlock, reportError]);

  // Process conversion
  const processConversion = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const markdown = convertJsonToMarkdown(input);
    setOutput(markdown);
    
    if (markdown !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON to Markdown conversion successful",
        description: `Generated ${stats?.outputLines || 0} lines using ${stats?.markdownType || markdownType} format.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Conversion failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, convertJsonToMarkdown, recentInputs, setRecentInputs, stats?.outputLines, stats?.markdownType, markdownType, toast]);

  // Copy Markdown result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied Markdown",
        description: "Markdown content has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToMarkdownConverter.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy Markdown content.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download Markdown file
  const downloadMarkdown = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `markdown-output-${Date.now()}.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Markdown file downloaded",
        description: "Your Markdown file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToMarkdownConverter.downloadMarkdown');
      toast({
        title: "Download failed",
        description: "Unable to download Markdown file.",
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
      case 'markdownType':
        setMarkdownType(value);
        break;
      case 'includeHeaders':
        setIncludeHeaders(value);
        break;
      case 'includeTitle':
        setIncludeTitle(value);
        break;
      case 'titleText':
        setTitleText(value);
        break;
      case 'includeCodeBlock':
        setIncludeCodeBlock(value);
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
    setMarkdownType(settings.markdownType || 'table');
    setIncludeHeaders(settings.includeHeaders !== false);
    setIncludeTitle(settings.includeTitle !== false);
    setTitleText(settings.titleText || 'JSON Data');
    setIncludeCodeBlock(settings.includeCodeBlock !== false);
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
          <h1 className="text-2xl font-bold">JSON to Markdown Converter</h1>
          <p className="text-sm text-muted-foreground">
            Convert JSON data to Markdown with customizable formats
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.inputRecords}</div>
                <div className="text-xs text-blue-600">Input Records</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.outputLines}</div>
                <div className="text-xs text-green-600">Markdown Lines</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats.markdownType}</div>
                <div className="text-xs text-orange-600">Format Type</div>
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
                <Label htmlFor="upload-json-markdown" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-markdown"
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
              <span>Markdown Output</span>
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
                  onClick={downloadMarkdown}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Markdown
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
            <Label htmlFor="markdown-type">Markdown Type</Label>
            <Input
              id="markdown-type"
              value={markdownType}
              onChange={(e) => updateSettings('markdownType', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="title-text">Title Text</Label>
            <Input
              id="title-text"
              value={titleText}
              onChange={(e) => updateSettings('titleText', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-headers"
              checked={includeHeaders}
              onCheckedChange={(checked) => updateSettings('includeHeaders', checked)}
            />
            <Label htmlFor="include-headers">Include Headers</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-title"
              checked={includeTitle}
              onCheckedChange={(checked) => updateSettings('includeTitle', checked)}
            />
            <Label htmlFor="include-title">Include Title</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-code-block"
              checked={includeCodeBlock}
              onCheckedChange={(checked) => updateSettings('includeCodeBlock', checked)}
            />
            <Label htmlFor="include-code-block">Include Raw JSON</Label>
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
                  { id: 1, name: "John Doe", email: "john@example.com", age: 30, active: true },
                  { id: 2, name: "Jane Smith", email: "jane@example.com", age: 25, active: false },
                  { id: 3, name: "Bob Johnson", email: "bob@example.com", age: 35, active: true }
                ], null, 2);
                setInput(usersJson);
                setMarkdownType('table');
                setTitleText('User Data Table');
              }}
              variant="outline"
              className="w-full"
            >
              <Table className="h-4 w-4" />
              Load User Table
            </Button>
            
            <Button
              onClick={() => {
                const productsJson = JSON.stringify([
                  { 
                    id: 1, 
                    name: "Laptop", 
                    price: 999.99, 
                    category: "Electronics",
                    in_stock: true
                  },
                  { 
                    id: 2, 
                    name: "Phone", 
                    price: 699.99, 
                    category: "Electronics",
                    in_stock: false
                  }
                ], null, 2);
                setInput(productsJson);
                setMarkdownType('list');
                setTitleText('Product Catalog');
              }}
              variant="outline"
              className="w-full"
            >
              <List className="h-4 w-4" />
              Load Product List
            </Button>

            <Button
              onClick={() => {
                const ordersJson = JSON.stringify([
                  {
                    order_id: 101,
                    customer_name: "John Doe",
                    total: 99.99,
                    status: "completed"
                  },
                  {
                    order_id: 102,
                    customer_name: "Jane Smith",
                    total: 149.99,
                    status: "pending"
                  }
                ], null, 2);
                setInput(ordersJson);
                setMarkdownType('cards');
                setTitleText('Order Details');
              }}
              variant="outline"
              className="w-full"
            >
              <FileCode className="h-4 w-4" />
              Load Order Cards
            </Button>

            <Button
              onClick={() => {
                const simpleJson = JSON.stringify([
                  { name: "John Doe", age: 30, email: "john@example.com" },
                  { name: "Jane Smith", age: 25, email: "jane@example.com" }
                ], null, 2);
                setInput(simpleJson);
                setMarkdownType('code');
                setTitleText('Raw JSON Data');
              }}
              variant="outline"
              className="w-full"
            >
              <FileMarkdown className="h-4 w-4" />
              Load Raw JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonToMarkdownConverter;