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
  FileSpreadsheet,
  Table,
  Columns,
  List,
  Settings,
  Target,
  Zap,
  DatabaseZap,
  Monitor,
  FileCode,
  FileSpreadsheet as FileExcel,
  FileText as FileCsv
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonToCsvConverterProps {
  className?: string;
}

interface ConversionStats {
  inputRecords: number;
  outputRows: number;
  outputColumns: number;
  estimatedSize: number;
}

const JsonToCsvConverter: React.FC<JsonToCsvConverterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [includeHeaders, setIncludeHeaders] = useState<boolean>(true);
  const [flattenObjects, setFlattenObjects] = useState<boolean>(true);
  const [arrayHandling, setArrayHandling] = useState<string>('join');
  const [delimiter, setDelimiter] = useState<string>(',');
  const [quoteCharacter, setQuoteCharacter] = useState<string>('"');
  const [includeBom, setIncludeBom] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-to-csv-recent', []);
  const [settings, setSettings] = useLocalStorage('json-to-csv-settings', {
    includeHeaders: true,
    flattenObjects: true,
    arrayHandling: 'join',
    delimiter: ',',
    quoteCharacter: '"',
    includeBom: false,
    showPreview: true,
    showStats: true
  });

  // Flatten nested objects
  const flattenObject = useCallback((obj: any, prefix = ''): Record<string, any> => {
    const flattened: Record<string, any> = {};
    
    for (const key in obj) {
      if (obj[key] === null || obj[key] === undefined) {
        flattened[prefix + key] = '';
      } else if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
        Object.assign(flattened, flattenObject(obj[key], prefix + key + '.'));
      } else if (Array.isArray(obj[key])) {
        if (arrayHandling === 'join') {
          flattened[prefix + key] = obj[key].join('|');
        } else if (arrayHandling === 'first') {
          flattened[prefix + key] = obj[key][0] || '';
        } else if (arrayHandling === 'count') {
          flattened[prefix + key] = obj[key].length;
        }
      } else {
        flattened[prefix + key] = obj[key];
      }
    }
    
    return flattened;
  }, [arrayHandling]);

  // Escape CSV values
  const escapeCsvValue = useCallback((value: any): string => {
    if (value === null || value === undefined) {
      return '';
    }
    
    const stringValue = String(value);
    
    // Check if value contains delimiter, quote character, or newlines
    const needsQuotes = stringValue.includes(delimiter) || 
                       stringValue.includes(quoteCharacter) || 
                       stringValue.includes('\n') || 
                       stringValue.includes('\r');
    
    if (needsQuotes) {
      // Escape quote characters by doubling them
      const escapedValue = stringValue.replace(new RegExp(quoteCharacter, 'g'), quoteCharacter + quoteCharacter);
      return `${quoteCharacter}${escapedValue}${quoteCharacter}`;
    }
    
    return stringValue;
  }, [delimiter, quoteCharacter]);

  // Convert JSON to CSV
  const convertJsonToCsv = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let csv = '';
      
      // Handle arrays
      let data = Array.isArray(parsed) ? parsed : [parsed];
      
      if (data.length === 0) {
        return 'No data available';
      }
      
      // Flatten objects if requested
      if (flattenObjects) {
        data = data.map(item => flattenObject(item));
      }
      
      // Get all unique headers
      const allHeaders = new Set<string>();
      data.forEach(item => {
        Object.keys(item).forEach(key => allHeaders.add(key));
      });
      
      const headers = Array.from(allHeaders).sort();
      
      // Add BOM if requested
      if (includeBom) {
        csv += '\uFEFF';
      }
      
      // Add headers
      if (includeHeaders) {
        csv += headers.map(header => escapeCsvValue(header)).join(delimiter) + '\n';
      }
      
      // Add data rows
      data.forEach(item => {
        const row = headers.map(header => escapeCsvValue(item[header]));
        csv += row.join(delimiter) + '\n';
      });
      
      // Calculate stats
      const conversionStats: ConversionStats = {
        inputRecords: Array.isArray(parsed) ? parsed.length : 1,
        outputRows: includeHeaders ? data.length + 1 : data.length,
        outputColumns: headers.length,
        estimatedSize: csv.length
      };
      
      setStats(conversionStats);
      
      return csv;
    } catch (error) {
      reportError(error as Error, 'JsonToCsvConverter.convertJsonToCsv');
      return 'Invalid JSON';
    }
  }, [includeHeaders, flattenObjects, arrayHandling, delimiter, quoteCharacter, includeBom, flattenObject, escapeCsvValue, reportError]);

  // Process conversion
  const processConversion = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const csv = convertJsonToCsv(input);
    setOutput(csv);
    
    if (csv !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON to CSV conversion successful",
        description: `Generated CSV with ${stats?.outputRows || 0} rows and ${stats?.outputColumns || 0} columns.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Conversion failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, convertJsonToCsv, recentInputs, setRecentInputs, stats?.outputRows, stats?.outputColumns, toast]);

  // Copy CSV result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied CSV",
        description: "CSV data has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToCsvConverter.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy CSV data.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download CSV file
  const downloadCsv = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `csv-data-${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "CSV file downloaded",
        description: "Your CSV file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToCsvConverter.downloadCsv');
      toast({
        title: "Download failed",
        description: "Unable to download CSV file.",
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
      case 'includeHeaders':
        setIncludeHeaders(value);
        break;
      case 'flattenObjects':
        setFlattenObjects(value);
        break;
      case 'arrayHandling':
        setArrayHandling(value);
        break;
      case 'delimiter':
        setDelimiter(value);
        break;
      case 'quoteCharacter':
        setQuoteCharacter(value);
        break;
      case 'includeBom':
        setIncludeBom(value);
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
    setIncludeHeaders(settings.includeHeaders !== false);
    setFlattenObjects(settings.flattenObjects !== false);
    setArrayHandling(settings.arrayHandling || 'join');
    setDelimiter(settings.delimiter || ',');
    setQuoteCharacter(settings.quoteCharacter || '"');
    setIncludeBom(settings.includeBom || false);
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
          <h1 className="text-2xl font-bold">JSON to CSV Converter</h1>
          <p className="text-sm text-muted-foreground">
            Convert JSON data to CSV format with customizable options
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
                <div className="text-2xl font-bold text-green-600">{stats.outputRows}</div>
                <div className="text-xs text-green-600">CSV Rows</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats.outputColumns}</div>
                <div className="text-xs text-orange-600">CSV Columns</div>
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
                <Label htmlFor="upload-json-csv" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-csv"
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
              <span>CSV Output</span>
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
                  onClick={downloadCsv}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download CSV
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
            <Label htmlFor="delimiter">Delimiter</Label>
            <Input
              id="delimiter"
              value={delimiter}
              onChange={(e) => updateSettings('delimiter', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="quote-character">Quote Character</Label>
            <Input
              id="quote-character"
              value={quoteCharacter}
              onChange={(e) => updateSettings('quoteCharacter', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="array-handling">Array Handling</Label>
            <Input
              id="array-handling"
              value={arrayHandling}
              onChange={(e) => updateSettings('arrayHandling', e.target.value)}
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
              id="flatten-objects"
              checked={flattenObjects}
              onCheckedChange={(checked) => updateSettings('flattenObjects', checked)}
            />
            <Label htmlFor="flatten-objects">Flatten Objects</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-bom"
              checked={includeBom}
              onCheckedChange={(checked) => updateSettings('includeBom', checked)}
            />
            <Label htmlFor="include-bom">Include BOM</Label>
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
                  { id: 1, name: "John Doe", email: "john@example.com", age: 30, active: true, department: "Engineering" },
                  { id: 2, name: "Jane Smith", email: "jane@example.com", age: 25, active: false, department: "Marketing" },
                  { id: 3, name: "Bob Johnson", email: "bob@example.com", age: 35, active: true, department: "Sales" }
                ], null, 2);
                setInput(usersJson);
                setDelimiter(',');
                setIncludeBom(true);
              }}
              variant="outline"
              className="w-full"
            >
              <FileCsv className="h-4 w-4" />
              Load Employee Data
            </Button>
            
            <Button
              onClick={() => {
                const productsJson = JSON.stringify([
                  { 
                    id: 1, 
                    name: "Laptop", 
                    price: 999.99, 
                    category: "Electronics",
                    tags: ["computer", "gaming", "work"],
                    specs: { ram: "16GB", storage: "512GB SSD", screen: "15.6 inch" }
                  },
                  { 
                    id: 2, 
                    name: "Phone", 
                    price: 699.99, 
                    category: "Electronics",
                    tags: ["mobile", "communication"],
                    specs: { ram: "8GB", storage: "256GB", screen: "6.5 inch" }
                  }
                ], null, 2);
                setInput(productsJson);
                setDelimiter(';');
                setFlattenObjects(true);
                setArrayHandling('join');
              }}
              variant="outline"
              className="w-full"
            >
              <FileExcel className="h-4 w-4" />
              Load Product Data
            </Button>

            <Button
              onClick={() => {
                const ordersJson = JSON.stringify([
                  {
                    order_id: 101,
                    customer_name: "John Doe",
                    total: 99.99,
                    status: "completed",
                    items: [
                      { name: "Book", quantity: 2, price: 24.99 },
                      { name: "Pen", quantity: 1, price: 5.00 }
                    ]
                  },
                  {
                    order_id: 102,
                    customer_name: "Jane Smith",
                    total: 149.99,
                    status: "pending",
                    items: [
                      { name: "Notebook", quantity: 3, price: 19.99 },
                      { name: "Marker", quantity: 5, price: 10.00 }
                    ]
                  }
                ], null, 2);
                setInput(ordersJson);
                setDelimiter('\t');
                setArrayHandling('join');
              }}
              variant="outline"
              className="w-full"
            >
              <Table className="h-4 w-4" />
              Load Order Data
            </Button>

            <Button
              onClick={() => {
                const simpleJson = JSON.stringify([
                  { name: "John Doe", age: 30, email: "john@example.com", skills: ["JavaScript", "React", "Node.js"] },
                  { name: "Jane Smith", age: 25, email: "jane@example.com", skills: ["Python", "Django", "SQL"] }
                ], null, 2);
                setInput(simpleJson);
                setDelimiter(',');
                setArrayHandling('first');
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

export default JsonToCsvConverter;