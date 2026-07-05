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
  FileXml,
  Table,
  Columns,
  List,
  Settings
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonToXmlConverterProps {
  className?: string;
}

interface ConversionStats {
  inputRecords: number;
  outputElements: number;
  estimatedSize: number;
  rootElement: string;
}

const JsonToXmlConverter: React.FC<JsonToXmlConverterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [rootElement, setRootElement] = useState<string>('root');
  const [indentSize, setIndentSize] = useState<number>(2);
  const [includeDeclaration, setIncludeDeclaration] = useState<boolean>(true);
  const [includeAttributes, setIncludeAttributes] = useState<boolean>(false);
  const [arrayElementName, setArrayElementName] = useState<string>('item');
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-to-xml-recent', []);
  const [settings, setSettings] = useLocalStorage('json-to-xml-settings', {
    rootElement: 'root',
    indentSize: 2,
    includeDeclaration: true,
    includeAttributes: false,
    arrayElementName: 'item',
    showPreview: true,
    showStats: true
  });

  // Convert JSON to XML
  const convertJsonToXml = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let xml = '';
      
      // Add XML declaration
      if (includeDeclaration) {
        xml += '<?xml version="1.0" encoding="UTF-8"?>\n';
      }
      
      // Add root element
      xml += `<${rootElement}>\n`;
      
      // Convert data
      const indent = ' '.repeat(indentSize);
      const convertNode = (data: any, level: number = 1, parentKey?: string): string => {
        let result = '';
        const currentIndent = indent.repeat(level);
        
        if (Array.isArray(data)) {
          data.forEach((item, index) => {
            result += `${currentIndent}<${arrayElementName}>\n`;
            result += convertNode(item, level + 1);
            result += `${currentIndent}</${arrayElementName}>\n`;
          });
        } else if (typeof data === 'object' && data !== null) {
          Object.keys(data).forEach(key => {
            const value = data[key];
            const elementName = key;
            
            if (Array.isArray(value) && includeAttributes) {
              // Try to convert array to attributes if it makes sense
              result += `${currentIndent}<${elementName}>\n`;
              value.forEach((item, index) => {
                result += `${currentIndent}${indent}<${arrayElementName}>\n`;
                result += convertNode(item, level + 2);
                result += `${currentIndent}${indent}</${arrayElementName}>\n`;
              });
              result += `${currentIndent}</${elementName}>\n`;
            } else if (typeof value === 'object' && value !== null) {
              result += `${currentIndent}<${elementName}>\n`;
              result += convertNode(value, level + 1);
              result += `${currentIndent}</${elementName}>\n`;
            } else {
              // Simple value
              const escapedValue = String(value).replace(/[&<>"']/g, (char) => {
                switch (char) {
                  case '&': return '&';
                  case '<': return '<';
                  case '>': return '>';
                  case '"': return '"';
                  case "'": return ''';
                  default: return char;
                }
              });
              result += `${currentIndent}<${elementName}>${escapedValue}</${elementName}>\n`;
            }
          });
        } else {
          // Simple value at root level
          const escapedValue = String(data).replace(/[&<>"']/g, (char) => {
            switch (char) {
              case '&': return '&';
              case '<': return '<';
              case '>': return '>';
              case '"': return '"';
              case "'": return ''';
              default: return char;
            }
          });
          result += `${currentIndent}<${parentKey || 'value'}>${escapedValue}</${parentKey || 'value'}>\n`;
        }
        
        return result;
      };
      
      if (Array.isArray(parsed)) {
        parsed.forEach((item, index) => {
          xml += `${indent}<${arrayElementName}>\n`;
          xml += convertNode(item, 2);
          xml += `${indent}</${arrayElementName}>\n`;
        });
      } else if (typeof parsed === 'object' && parsed !== null) {
        xml += convertNode(parsed, 1);
      } else {
        // Simple value
        xml += `${indent}<value>${parsed}</value>\n`;
      }
      
      xml += `</${rootElement}>`;
      
      // Calculate stats
      const lines = xml.split('\n');
      const elementCount = lines.filter(line => line.trim().startsWith('<') && !line.trim().startsWith('<?')).length;
      
      const conversionStats: ConversionStats = {
        inputRecords: Array.isArray(parsed) ? parsed.length : 1,
        outputElements: elementCount,
        estimatedSize: xml.length,
        rootElement
      };
      
      setStats(conversionStats);
      
      return xml;
    } catch (error) {
      reportError(error as Error, 'JsonToXmlConverter.convertJsonToXml');
      return 'Invalid JSON';
    }
  }, [includeDeclaration, rootElement, indentSize, includeAttributes, arrayElementName, reportError]);

  // Process conversion
  const processConversion = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const xml = convertJsonToXml(input);
    setOutput(xml);
    
    if (xml !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON to XML conversion successful",
        description: `Converted to XML with ${stats?.outputElements || 0} elements.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Conversion failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, convertJsonToXml, recentInputs, setRecentInputs, stats?.outputElements, toast]);

  // Copy XML result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied XML",
        description: "XML data has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToXmlConverter.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy XML data.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download XML file
  const downloadXml = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'application/xml;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `converted-data-${Date.now()}.xml`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "XML file downloaded",
        description: "Your XML file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToXmlConverter.downloadXml');
      toast({
        title: "Download failed",
        description: "Unable to download XML file.",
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
      case 'rootElement':
        setRootElement(value);
        break;
      case 'indentSize':
        setIndentSize(value);
        break;
      case 'includeDeclaration':
        setIncludeDeclaration(value);
        break;
      case 'includeAttributes':
        setIncludeAttributes(value);
        break;
      case 'arrayElementName':
        setArrayElementName(value);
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
    setRootElement(settings.rootElement || 'root');
    setIndentSize(settings.indentSize || 2);
    setIncludeDeclaration(settings.includeDeclaration !== false);
    setIncludeAttributes(settings.includeAttributes || false);
    setArrayElementName(settings.arrayElementName || 'item');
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
          <h1 className="text-2xl font-bold">JSON to XML Converter</h1>
          <p className="text-sm text-muted-foreground">
            Convert JSON data to XML format with customizable options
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
                <div className="text-xs text-green-600">XML Elements</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{stats.rootElement}</div>
                <div className="text-xs text-purple-600">Root Element</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{(stats.estimatedSize / 1024).toFixed(2)} KB</div>
                <div className="text-xs text-orange-600">Estimated Size</div>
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
                <Label htmlFor="upload-json-xml" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-xml"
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
              <span>XML Output</span>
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
                  onClick={downloadXml}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download XML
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
            <Label htmlFor="root-element">Root Element</Label>
            <Input
              id="root-element"
              value={rootElement}
              onChange={(e) => updateSettings('rootElement', e.target.value)}
              className="text-xs"
            />
          </div>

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

          <div className="space-y-2">
            <Label htmlFor="array-element-name">Array Element Name</Label>
            <Input
              id="array-element-name"
              value={arrayElementName}
              onChange={(e) => updateSettings('arrayElementName', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-declaration"
              checked={includeDeclaration}
              onCheckedChange={(checked) => updateSettings('includeDeclaration', checked)}
            />
            <Label htmlFor="include-declaration">Include XML Declaration</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-attributes"
              checked={includeAttributes}
              onCheckedChange={(checked) => updateSettings('includeAttributes', checked)}
            />
            <Label htmlFor="include-attributes">Include Attributes</Label>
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
                const productsJson = JSON.stringify([
                  { 
                    id: 1, 
                    name: "Laptop", 
                    price: 999.99, 
                    category: "Electronics",
                    specs: { ram: "16GB", storage: "512GB SSD", screen: "15.6 inch" }
                  },
                  { 
                    id: 2, 
                    name: "Phone", 
                    price: 699.99, 
                    category: "Electronics",
                    specs: { ram: "8GB", storage: "256GB", screen: "6.5 inch" }
                  }
                ], null, 2);
                setInput(productsJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Columns className="h-4 w-4" />
              Load Product Data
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
                        }
                      }
                    },
                    database: {
                      host: "localhost",
                      port: 5432,
                      ssl: true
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
                  active: true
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

export default JsonToXmlConverter;