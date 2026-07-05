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
  FileHtml,
  Table,
  Columns,
  List,
  Settings,
  Target,
  Zap,
  DatabaseZap,
  Monitor
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonToHtmlConverterProps {
  className?: string;
}

interface ConversionStats {
  inputRecords: number;
  outputElements: number;
  estimatedSize: number;
  htmlType: string;
}

const JsonToHtmlConverter: React.FC<JsonToHtmlConverterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [htmlType, setHtmlType] = useState<string>('table');
  const [includeStyles, setIncludeStyles] = useState<boolean>(true);
  const [includeScripts, setIncludeScripts] = useState<boolean>(false);
  const [includeHeaders, setIncludeHeaders] = useState<boolean>(true);
  const [includeTitle, setIncludeTitle] = useState<boolean>(true);
  const [titleText, setTitleText] = useState<string>('JSON to HTML');
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-to-html-recent', []);
  const [settings, setSettings] = useLocalStorage('json-to-html-settings', {
    htmlType: 'table',
    includeStyles: true,
    includeScripts: false,
    includeHeaders: true,
    includeTitle: true,
    titleText: 'JSON to HTML',
    showPreview: true,
    showStats: true
  });

  // Convert JSON to HTML Table
  const convertToTable = useCallback((data: any[]): string => {
    if (data.length === 0) return '<p>No data available</p>';
    
    // Get all unique columns
    const allColumns = new Set<string>();
    data.forEach(item => {
      if (typeof item === 'object' && item !== null) {
        Object.keys(item).forEach(key => allColumns.add(key));
      }
    });
    
    const columns = Array.from(allColumns);
    
    let html = '<table class="json-table">\n';
    
    // Add headers
    if (includeHeaders) {
      html += '  <thead>\n    <tr>\n';
      columns.forEach(column => {
        html += `      <th>${escapeHtml(column)}</th>\n`;
      });
      html += '    </tr>\n  </thead>\n';
    }
    
    // Add data rows
    html += '  <tbody>\n';
    data.forEach(item => {
      html += '    <tr>\n';
      columns.forEach(column => {
        const value = item[column];
        const displayValue = value === null || value === undefined ? '' : String(value);
        html += `      <td>${escapeHtml(displayValue)}</td>\n`;
      });
      html += '    </tr>\n';
    });
    html += '  </tbody>\n</table>';
    
    return html;
  }, [includeHeaders]);

  // Convert JSON to HTML List
  const convertToList = useCallback((data: any[]): string => {
    if (data.length === 0) return '<p>No data available</p>';
    
    let html = '<ul class="json-list">\n';
    data.forEach((item, index) => {
      html += `  <li class="json-item" data-index="${index}">\n`;
      
      if (typeof item === 'object' && item !== null) {
        html += '    <div class="item-content">\n';
        Object.keys(item).forEach(key => {
          const value = item[key];
          const displayValue = value === null || value === undefined ? '' : String(value);
          html += `      <div class="field"><strong>${escapeHtml(key)}:</strong> ${escapeHtml(displayValue)}</div>\n`;
        });
        html += '    </div>\n';
      } else {
        html += `    <div class="item-content">${escapeHtml(String(item))}</div>\n`;
      }
      
      html += '  </li>\n';
    });
    html += '</ul>';
    
    return html;
  }, []);

  // Convert JSON to HTML Cards
  const convertToCards = useCallback((data: any[]): string => {
    if (data.length === 0) return '<p>No data available</p>';
    
    let html = '<div class="json-cards">\n';
    data.forEach((item, index) => {
      html += `  <div class="json-card" data-index="${index}">\n`;
      
      if (typeof item === 'object' && item !== null) {
        html += '    <div class="card-content">\n';
        Object.keys(item).forEach(key => {
          const value = item[key];
          const displayValue = value === null || value === undefined ? '' : String(value);
          html += `      <div class="card-field"><strong>${escapeHtml(key)}:</strong> ${escapeHtml(displayValue)}</div>\n`;
        });
        html += '    </div>\n';
      } else {
        html += `    <div class="card-content">${escapeHtml(String(item))}</div>\n`;
      }
      
      html += '  </div>\n';
    });
    html += '</div>';
    
    return html;
  }, []);

  // Escape HTML special characters
  const escapeHtml = useCallback((text: string): string => {
    return text
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"')
      .replace(/'/g, '&#039;');
  }, []);

  // Convert JSON to HTML
  const convertJsonToHtml = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let html = '';
      
      // Handle arrays
      const data = Array.isArray(parsed) ? parsed : [parsed];
      
      if (data.length === 0) {
        return '<!DOCTYPE html>\n<html>\n<head>\n  <title>No Data</title>\n</head>\n<body>\n  <p>No data available</p>\n</body>\n</html>';
      }
      
      // Generate HTML structure
      if (includeTitle) {
        html += '<!DOCTYPE html>\n<html>\n<head>\n';
        html += `  <title>${escapeHtml(titleText)}</title>\n`;
        
        if (includeStyles) {
          html += '  <style>\n';
          html += getStyles();
          html += '  </style>\n';
        }
        
        if (includeScripts) {
          html += '  <script>\n';
          html += getScripts();
          html += '  </script>\n';
        }
        
        html += '</head>\n<body>\n';
        
        if (includeTitle) {
          html += `  <h1>${escapeHtml(titleText)}</h1>\n`;
        }
      }
      
      // Generate content based on type
      let content = '';
      switch (htmlType) {
        case 'table':
          content = convertToTable(data);
          break;
        case 'list':
          content = convertToList(data);
          break;
        case 'cards':
          content = convertToCards(data);
          break;
        default:
          content = convertToTable(data);
      }
      
      html += content;
      
      if (includeTitle) {
        html += '\n</body>\n</html>';
      }
      
      // Calculate stats
      const conversionStats: ConversionStats = {
        inputRecords: data.length,
        outputElements: (html.match(/<[^>]+>/g) || []).length,
        estimatedSize: html.length,
        htmlType
      };
      
      setStats(conversionStats);
      
      return html;
    } catch (error) {
      reportError(error as Error, 'JsonToHtmlConverter.convertJsonToHtml');
      return 'Invalid JSON';
    }
  }, [htmlType, includeStyles, includeScripts, includeHeaders, includeTitle, titleText, escapeHtml, convertToTable, convertToList, convertToCards, reportError]);

  // Get CSS styles
  const getStyles = useCallback((): string => {
    switch (htmlType) {
      case 'table':
        return `
.json-table {
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0;
  font-family: Arial, sans-serif;
}

.json-table th,
.json-table td {
  border: 1px solid #ddd;
  padding: 12px;
  text-align: left;
}

.json-table th {
  background-color: #f2f2f2;
  font-weight: bold;
}

.json-table tr:nth-child(even) {
  background-color: #f9f9f9;
}

.json-table tr:hover {
  background-color: #f1f1f1;
}`;
      
      case 'list':
        return `
.json-list {
  list-style: none;
  padding: 0;
  margin: 20px 0;
}

.json-item {
  background: #f9f9f9;
  border: 1px solid #ddd;
  margin: 10px 0;
  padding: 15px;
  border-radius: 5px;
}

.json-item:hover {
  background: #f1f1f1;
}

.field {
  margin: 5px 0;
}`;

      case 'cards':
        return `
.json-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin: 20px 0;
}

.json-card {
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.json-card:hover {
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.card-field {
  margin: 10px 0;
  padding: 8px;
  background: #f5f5f5;
  border-radius: 4px;
}`;
      
      default:
        return '';
    }
  }, [htmlType]);

  // Get JavaScript
  const getScripts = useCallback((): string => {
    return `
document.addEventListener('DOMContentLoaded', function() {
  console.log('JSON to HTML conversion complete');
  
  // Add interactivity based on type
  const type = '${htmlType}';
  
  if (type === 'table') {
    // Add table sorting functionality
    const headers = document.querySelectorAll('.json-table th');
    headers.forEach(header => {
      header.style.cursor = 'pointer';
      header.addEventListener('click', function() {
        sortTable(this.cellIndex);
      });
    });
  }
  
  function sortTable(columnIndex) {
    const table = document.querySelector('.json-table tbody');
    const rows = Array.from(table.querySelectorAll('tr'));
    
    rows.sort((a, b) => {
      const aValue = a.cells[columnIndex].textContent.trim();
      const bValue = b.cells[columnIndex].textContent.trim();
      
      if (!isNaN(aValue) && !isNaN(bValue)) {
        return parseFloat(aValue) - parseFloat(bValue);
      }
      
      return aValue.localeCompare(bValue);
    });
    
    rows.forEach(row => table.appendChild(row));
  }
});
`;
  }, [htmlType]);

  // Process conversion
  const processConversion = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const html = convertJsonToHtml(input);
    setOutput(html);
    
    if (html !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON to HTML conversion successful",
        description: `Generated ${stats?.outputElements || 0} HTML elements using ${stats?.htmlType || htmlType} layout.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Conversion failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, convertJsonToHtml, recentInputs, setRecentInputs, stats?.outputElements, stats?.htmlType, htmlType, toast]);

  // Copy HTML result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied HTML",
        description: "HTML code has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToHtmlConverter.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy HTML code.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download HTML file
  const downloadHtml = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `html-output-${Date.now()}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "HTML file downloaded",
        description: "Your HTML file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToHtmlConverter.downloadHtml');
      toast({
        title: "Download failed",
        description: "Unable to download HTML file.",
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
      case 'htmlType':
        setHtmlType(value);
        break;
      case 'includeStyles':
        setIncludeStyles(value);
        break;
      case 'includeScripts':
        setIncludeScripts(value);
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
    setHtmlType(settings.htmlType || 'table');
    setIncludeStyles(settings.includeStyles !== false);
    setIncludeScripts(settings.includeScripts || false);
    setIncludeHeaders(settings.includeHeaders !== false);
    setIncludeTitle(settings.includeTitle !== false);
    setTitleText(settings.titleText || 'JSON to HTML');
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
          <h1 className="text-2xl font-bold">JSON to HTML Converter</h1>
          <p className="text-sm text-muted-foreground">
            Convert JSON data to HTML with customizable layouts and styling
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
                <div className="text-2xl font-bold text-green-600">{stats.outputElements}</div>
                <div className="text-xs text-green-600">HTML Elements</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats.htmlType}</div>
                <div className="text-xs text-orange-600">Layout Type</div>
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
                <Label htmlFor="upload-json-html" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-html"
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
              <span>HTML Output</span>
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
                  onClick={downloadHtml}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download HTML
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
            <Label htmlFor="html-type">HTML Type</Label>
            <Input
              id="html-type"
              value={htmlType}
              onChange={(e) => updateSettings('htmlType', e.target.value)}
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
              id="include-styles"
              checked={includeStyles}
              onCheckedChange={(checked) => updateSettings('includeStyles', checked)}
            />
            <Label htmlFor="include-styles">Include CSS Styles</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-scripts"
              checked={includeScripts}
              onCheckedChange={(checked) => updateSettings('includeScripts', checked)}
            />
            <Label htmlFor="include-scripts">Include JavaScript</Label>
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
                setHtmlType('table');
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
                setHtmlType('cards');
                setTitleText('Product Catalog');
              }}
              variant="outline"
              className="w-full"
            >
              <Monitor className="h-4 w-4" />
              Load Product Cards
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
                setHtmlType('list');
                setTitleText('Order List');
              }}
              variant="outline"
              className="w-full"
            >
              <List className="h-4 w-4" />
              Load Order List
            </Button>

            <Button
              onClick={() => {
                const simpleJson = JSON.stringify([
                  { name: "John Doe", age: 30, email: "john@example.com" },
                  { name: "Jane Smith", age: 25, email: "jane@example.com" }
                ], null, 2);
                setInput(simpleJson);
                setHtmlType('table');
                setTitleText('Simple Data');
              }}
              variant="outline"
              className="w-full"
            >
              <FileJson className="h-4 w-4" />
              Load Simple Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonToHtmlConverter;