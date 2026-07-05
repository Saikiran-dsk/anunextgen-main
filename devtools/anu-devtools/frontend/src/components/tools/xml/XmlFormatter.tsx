import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Download, Upload, Copy, Clipboard, FileText, Code, Eye, BarChart3 } from 'lucide-react';

interface XmlFormatterProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface XmlFormatterState {
  input: string;
  output: string;
  options: {
    indentSize: number;
    indentType: 'spaces' | 'tabs';
    sortAttributes: boolean;
    collapseEmptyElements: boolean;
    preserveComments: boolean;
    preserveWhitespace: boolean;
    lineBreak: 'lf' | 'crlf' | 'cr';
  };
  isProcessing: boolean;
  error: string | null;
  stats: {
    inputSize: number;
    outputSize: number;
    processingTime: number;
    lines: number;
    elements: number;
    attributes: number;
  };
}

const XML_FORMATTER_DEFAULTS: XmlFormatterState = {
  input: '',
  output: '',
  options: {
    indentSize: 2,
    indentType: 'spaces',
    sortAttributes: false,
    collapseEmptyElements: false,
    preserveComments: true,
    preserveWhitespace: true,
    lineBreak: 'lf'
  },
  isProcessing: false,
  error: null,
  stats: {
    inputSize: 0,
    outputSize: 0,
    processingTime: 0,
    lines: 0,
    elements: 0,
    attributes: 0
  }
};

const XML_FORMATTER_EXAMPLES = [
  {
    name: 'Simple XML',
    input: `<root>
<element>value</element>
<another>text</another>
</root>`
  },
  {
    name: 'Complex XML',
    input: `<catalog>
  <book id="bk101">
    <author>Gambardella, Matthew</author>
    <title>XML Developer's Guide</title>
    <genre>Computer</genre>
    <price>44.95</price>
    <publish_date>2000-10-01</publish_date>
    <description>An in-depth look at creating applications with XML.</description>
  </book>
</catalog>`
  }
];

export default function XmlFormatter({ tool }: XmlFormatterProps) {
  const [state, setState] = useState<XmlFormatterState>(XML_FORMATTER_DEFAULTS);
  const [activeTab, setActiveTab] = useState<'input' | 'output' | 'preview' | 'stats'>('input');
  const [settings, setSettings] = useLocalStorage('xml-formatter-settings', {
    autoFormat: false,
    showStats: true,
    showPreview: true
  });
  
  const { toast } = useToast();
  const { uploadFile, isUploading } = useFileUpload();
  const { copyToClipboard, pasteFromClipboard } = useClipboard();

  // XML parsing and formatting functions
  const parseXml = useCallback((xmlString: string): Document => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');
    
    // Check for parsing errors
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      throw new Error('Invalid XML syntax');
    }
    
    return doc;
  }, []);

  const formatXml = useCallback((xmlString: string, options: XmlFormatterState['options']): string => {
    try {
      const doc = parseXml(xmlString);
      const serializer = new XMLSerializer();
      
      // Format the XML with proper indentation
      let formatted = serializer.serializeToString(doc);
      
      // Apply custom formatting options
      if (options.indentSize > 0) {
        const indent = options.indentType === 'spaces' 
          ? ' '.repeat(options.indentSize)
          : '\t';
        
        // Split into lines and reformat
        const lines = formatted.split('\n');
        let indentLevel = 0;
        const formattedLines: string[] = [];
        
        for (let line of lines) {
          line = line.trim();
          if (!line) continue;
          
          // Handle closing tags
          if (line.startsWith('</')) {
            indentLevel = Math.max(0, indentLevel - 1);
          }
          
          // Add indentation
          formattedLines.push(indent.repeat(indentLevel) + line);
          
          // Handle opening tags (but not self-closing)
          if (line.startsWith('<') && !line.startsWith('</') && !line.endsWith('/>')) {
            indentLevel++;
          }
        }
        
        formatted = formattedLines.join(options.lineBreak === 'lf' ? '\n' : options.lineBreak === 'crlf' ? '\r\n' : '\r');
      }
      
      return formatted;
    } catch (error) {
      throw new Error(`XML formatting failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [parseXml]);

  const calculateStats = useCallback((input: string, output: string, processingTime: number): XmlFormatterState['stats'] => {
    const inputLines = input.split('\n').length;
    const outputLines = output.split('\n').length;
    
    // Count XML elements
    const elementRegex = /<[a-zA-Z][^>]*>/g;
    const elements = (output.match(elementRegex) || []).length;
    
    // Count attributes
    const attrRegex = /\s[a-zA-Z-]+=/g;
    const attributes = (output.match(attrRegex) || []).length;
    
    return {
      inputSize: input.length,
      outputSize: output.length,
      processingTime,
      lines: outputLines,
      elements,
      attributes
    };
  }, []);

  const handleFormat = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter XML content to format', output: '' }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const result = formatXml(state.input, state.options);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      const stats = calculateStats(state.input, result, processingTime);
      
      setState(prev => ({
        ...prev,
        output: result,
        isProcessing: false,
        error: null,
        stats
      }));
      
      setActiveTab('output');
      
      toast({
        title: "XML Formatted Successfully",
        description: `Formatted ${stats.elements} elements in ${processingTime.toFixed(2)}ms`
      });
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while formatting XML',
        output: ''
      }));
      
      toast({
        title: "Formatting Failed",
        description: error instanceof Error ? error.message : 'Please check your XML syntax',
        variant: "destructive"
      });
    }
  }, [state.input, state.options, formatXml, calculateStats, toast]);

  const handleMinify = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter XML content to minify', output: '' }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      // Simple minification - remove all whitespace between tags
      const minified = state.input
        .replace(/\s+/g, ' ')
        .replace(/> </g, '><')
        .trim();
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      const stats = calculateStats(state.input, minified, processingTime);
      
      setState(prev => ({
        ...prev,
        output: minified,
        isProcessing: false,
        error: null,
        stats
      }));
      
      setActiveTab('output');
      
      toast({
        title: "XML Minified Successfully",
        description: `Minified from ${state.input.length} to ${minified.length} characters`
      });
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while minifying XML',
        output: ''
      }));
      
      toast({
        title: "Minification Failed",
        description: error instanceof Error ? error.message : 'Please check your XML syntax',
        variant: "destructive"
      });
    }
  }, [state.input, calculateStats, toast]);

  const handleClear = useCallback(() => {
    setState(prev => ({
      ...prev,
      input: '',
      output: '',
      error: null
    }));
    toast({
      title: "Cleared",
      description: "Input and output cleared"
    });
  }, [toast]);

  const handleCopyOutput = useCallback(async () => {
    if (!state.output) {
      toast({
        title: "Nothing to Copy",
        description: "Please format XML first",
        variant: "destructive"
      });
      return;
    }

    try {
      await copyToClipboard(state.output);
      toast({
        title: "Copied to Clipboard",
        description: "Formatted XML copied successfully"
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard",
        variant: "destructive"
      });
    }
  }, [state.output, copyToClipboard, toast]);

  const handlePasteInput = useCallback(async () => {
    try {
      const pastedText = await pasteFromClipboard();
      setState(prev => ({ ...prev, input: pastedText }));
      toast({
        title: "Pasted from Clipboard",
        description: "Content pasted successfully"
      });
    } catch (error) {
      toast({
        title: "Paste Failed",
        description: "Unable to paste from clipboard",
        variant: "destructive"
      });
    }
  }, [pasteFromClipboard, toast]);

  const handleFileUpload = useCallback(async (file: File) => {
    try {
      const content = await uploadFile(file);
      setState(prev => ({ ...prev, input: content }));
      toast({
        title: "File Loaded",
        description: `${file.name} loaded successfully`
      });
    } catch (error) {
      toast({
        title: "File Upload Failed",
        description: error instanceof Error ? error.message : 'Unable to load file',
        variant: "destructive"
      });
    }
  }, [uploadFile, toast]);

  const handleDownloadOutput = useCallback(() => {
    if (!state.output) {
      toast({
        title: "Nothing to Download",
        description: "Please format XML first",
        variant: "destructive"
      });
      return;
    }

    const blob = new Blob([state.output], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: "Formatted XML downloaded successfully"
    });
  }, [state.output, toast]);

  const handleLoadExample = useCallback((example: typeof XML_FORMATTER_EXAMPLES[0]) => {
    setState(prev => ({ ...prev, input: example.input, output: '', error: null }));
    setActiveTab('input');
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleOptionChange = useCallback((option: keyof XmlFormatterState['options'], value: any) => {
    setState(prev => ({
      ...prev,
      options: { ...prev.options, [option]: value }
    }));
    
    // Auto-format if enabled
    if (settings.autoFormat && state.input) {
      handleFormat();
    }
  }, [setState, settings.autoFormat, state.input, handleFormat]);

  const handleInputChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, input: value, output: '', error: null }));
    
    // Auto-format if enabled
    if (settings.autoFormat && value) {
      handleFormat();
    }
  }, [setState, settings.autoFormat, handleFormat]);

  if (state.error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{tool.name}</CardTitle>
            <CardDescription>{tool.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="text-red-800 font-semibold mb-2">Error</h3>
              <p className="text-red-700">{state.error}</p>
              <div className="mt-4 flex gap-2">
                <Button onClick={handleFormat}>Retry</Button>
                <Button onClick={handleClear} variant="outline">Clear</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle>{tool.name}</CardTitle>
          <CardDescription>{tool.description}</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Options Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="indentSize">Indent Size</Label>
              <Input
                id="indentSize"
                type="number"
                min="1"
                max="8"
                value={state.options.indentSize}
                onChange={(e) => handleOptionChange('indentSize', parseInt(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="indentType">Indent Type</Label>
              <Select
                value={state.options.indentType}
                onValueChange={(value) => handleOptionChange('indentType', value as 'spaces' | 'tabs')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select indent type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spaces">Spaces</SelectItem>
                  <SelectItem value="tabs">Tabs</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lineBreak">Line Break</Label>
              <Select
                value={state.options.lineBreak}
                onValueChange={(value) => handleOptionChange('lineBreak', value as 'lf' | 'crlf' | 'cr')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select line break" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lf">LF (Unix)</SelectItem>
                  <SelectItem value="crlf">CRLF (Windows)</SelectItem>
                  <SelectItem value="cr">CR (Mac)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="autoFormat">Auto Format</Label>
              <Switch
                id="autoFormat"
                checked={settings.autoFormat}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoFormat: checked }))}
              />
            </div>
          </div>

          {/* Boolean Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="flex items-center space-x-2">
              <Switch
                id="sortAttributes"
                checked={state.options.sortAttributes}
                onCheckedChange={(checked) => handleOptionChange('sortAttributes', checked)}
              />
              <Label htmlFor="sortAttributes">Sort Attributes</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="collapseEmptyElements"
                checked={state.options.collapseEmptyElements}
                onCheckedChange={(checked) => handleOptionChange('collapseEmptyElements', checked)}
              />
              <Label htmlFor="collapseEmptyElements">Collapse Empty Elements</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="preserveComments"
                checked={state.options.preserveComments}
                onCheckedChange={(checked) => handleOptionChange('preserveComments', checked)}
              />
              <Label htmlFor="preserveComments">Preserve Comments</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="preserveWhitespace"
                checked={state.options.preserveWhitespace}
                onCheckedChange={(checked) => handleOptionChange('preserveWhitespace', checked)}
              />
              <Label htmlFor="preserveWhitespace">Preserve Whitespace</Label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button onClick={handleFormat} disabled={state.isProcessing || !state.input.trim()}>
              {state.isProcessing ? 'Formatting...' : 'Format XML'}
            </Button>
            <Button onClick={handleMinify} variant="outline" disabled={state.isProcessing || !state.input.trim()}>
              Minify
            </Button>
            <Button onClick={handleClear} variant="outline">
              Clear
            </Button>
            <Button onClick={handlePasteInput} variant="outline">
              <Clipboard className="mr-2 h-4 w-4" />
              Paste
            </Button>
            <Button onClick={handleCopyOutput} variant="outline" disabled={!state.output}>
              <Copy className="mr-2 h-4 w-4" />
              Copy Output
            </Button>
            <Button onClick={handleDownloadOutput} variant="outline" disabled={!state.output}>
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </div>

          {/* Examples */}
          <div className="flex flex-wrap gap-2 mb-6">
            {XML_FORMATTER_EXAMPLES.map((example, index) => (
              <Button
                key={index}
                variant="outline"
                onClick={() => handleLoadExample(example)}
              >
                Load: {example.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList>
          <TabsTrigger value="input">
            <FileText className="mr-2 h-4 w-4" />
            Input
          </TabsTrigger>
          <TabsTrigger value="output">
            <Code className="mr-2 h-4 w-4" />
            Output
          </TabsTrigger>
          {settings.showPreview && (
            <TabsTrigger value="preview">
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </TabsTrigger>
          )}
          {settings.showStats && (
            <TabsTrigger value="stats">
              <BarChart3 className="mr-2 h-4 w-4" />
              Stats
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="input" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Input XML</CardTitle>
              <CardDescription>Enter or paste your XML content below</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Button onClick={handlePasteInput} variant="outline">
                    Paste from Clipboard
                  </Button>
                  <Button onClick={() => document.getElementById('fileInput')?.click()} variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload File
                  </Button>
                  <input
                    id="fileInput"
                    type="file"
                    accept=".xml,.xsl,.xsd,.wsdl,.svg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                  />
                </div>
                <Textarea
                  value={state.input}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder="Enter your XML content here..."
                  className="min-h-[300px] font-mono"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="output" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Formatted XML</CardTitle>
              <CardDescription>Formatted XML output</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Button onClick={handleCopyOutput} disabled={!state.output}>
                    Copy Output
                  </Button>
                  <Button onClick={handleDownloadOutput} variant="outline" disabled={!state.output}>
                    Download XML
                  </Button>
                </div>
                <div className="bg-background border rounded-lg p-4">
                  <pre className="whitespace-pre-wrap font-mono text-sm">
                    {state.output || 'Format XML to see output...'}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {settings.showPreview && (
          <TabsContent value="preview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>XML Preview</CardTitle>
                <CardDescription>Visual preview of formatted XML</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-background border rounded-lg p-4">
                  {state.output ? (
                    <pre className="whitespace-pre-wrap font-mono text-sm">
                      {state.output}
                    </pre>
                  ) : (
                    <p className="text-muted-foreground">Format XML to see preview</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {settings.showStats && (
          <TabsContent value="stats" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Statistics</CardTitle>
                <CardDescription>Processing statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-muted rounded-lg p-4">
                    <h4 className="font-semibold">Input Size</h4>
                    <p className="text-2xl font-bold">{state.stats.inputSize.toLocaleString()} bytes</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h4 className="font-semibold">Output Size</h4>
                    <p className="text-2xl font-bold">{state.stats.outputSize.toLocaleString()} bytes</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h4 className="font-semibold">Processing Time</h4>
                    <p className="text-2xl font-bold">{state.stats.processingTime.toFixed(2)} ms</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h4 className="font-semibold">Lines</h4>
                    <p className="text-2xl font-bold">{state.stats.lines}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h4 className="font-semibold">Elements</h4>
                    <p className="text-2xl font-bold">{state.stats.elements}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-4">
                    <h4 className="font-semibold">Attributes</h4>
                    <p className="text-2xl font-bold">{state.stats.attributes}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}