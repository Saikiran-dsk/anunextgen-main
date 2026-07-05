import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, Code, Eye, Settings } from 'lucide-react';

interface WsdlFormatterProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface WsdlFormatterState {
  input: string;
  output: string;
  options: {
    indentSize: number;
    indentType: 'spaces' | 'tabs';
    sortElements: boolean;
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
    elements: number;
    operations: number;
    messages: number;
  };
}

const WSDL_FORMATTER_DEFAULTS: WsdlFormatterState = {
  input: '',
  output: '',
  options: {
    indentSize: 2,
    indentType: 'spaces',
    sortElements: false,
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
    elements: 0,
    operations: 0,
    messages: 0
  }
};

const WSDL_FORMATTER_EXAMPLES = [
  {
    name: 'Simple WSDL',
    input: `<definitions xmlns="http://schemas.xmlsoap.org/wsdl/" xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" targetNamespace="http://example.com/">
<types>
<schema xmlns="http://www.w3.org/2001/XMLSchema">
<element name="request">
<complexType>
<sequence>
<element name="name" type="xsd:string"/>
</sequence>
</complexType>
</element>
</schema>
</types>
<message name="RequestMessage">
<part name="parameters" element="tns:request"/>
</message>
<portType name="ServicePortType">
<operation name="process">
<input message="tns:RequestMessage"/>
</operation>
</portType>
</definitions>`
  },
  {
    name: 'Complex WSDL',
    input: `<definitions xmlns="http://schemas.xmlsoap.org/wsdl/" xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" targetNamespace="http://example.com/">
<types><schema xmlns="http://www.w3.org/2001/XMLSchema"><element name="request"><complexType><sequence><element name="name" type="xsd:string"/></sequence></complexType></element></schema></types>
<message name="RequestMessage"><part name="parameters" element="tns:request"/></message>
<portType name="ServicePortType"><operation name="process"><input message="tns:RequestMessage"/></operation></portType>
</definitions>`
  }
];

export default function WsdlFormatter({ tool }: WsdlFormatterProps) {
  const [state, setState] = useState<WsdlFormatterState>(WSDL_FORMATTER_DEFAULTS);
  const { toast } = useToast();
  const { uploadFile } = useFileUpload();
  const { copyToClipboard, pasteFromClipboard } = useClipboard();

  const parseXml = useCallback((xmlString: string): Document => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');
    
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      throw new Error('Invalid WSDL syntax');
    }
    
    return doc;
  }, []);

  const formatWsdl = useCallback((xmlString: string, options: WsdlFormatterState['options']): string => {
    try {
      const doc = parseXml(xmlString);
      const serializer = new XMLSerializer();
      
      // Format the WSDL with proper indentation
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
      throw new Error(`WSDL formatting failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [parseXml]);

  const calculateStats = useCallback((input: string, output: string, processingTime: number): WsdlFormatterState['stats'] => {
    const inputLines = input.split('\n').length;
    const outputLines = output.split('\n').length;
    
    // Count WSDL elements
    const elementRegex = /<[a-zA-Z][^>]*>/g;
    const elements = (output.match(elementRegex) || []).length;
    
    // Count operations
    const operationRegex = /<operation[^>]*>/g;
    const operations = (output.match(operationRegex) || []).length;
    
    // Count messages
    const messageRegex = /<message[^>]*>/g;
    const messages = (output.match(messageRegex) || []).length;
    
    return {
      inputSize: input.length,
      outputSize: output.length,
      processingTime,
      elements,
      operations,
      messages
    };
  }, []);

  const handleFormat = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter WSDL content to format', output: '' }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const result = formatWsdl(state.input, state.options);
      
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
      
      toast({
        title: "WSDL Formatted Successfully",
        description: `Formatted ${stats.elements} elements, ${stats.operations} operations in ${processingTime.toFixed(2)}ms`
      });
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while formatting WSDL',
        output: ''
      }));
      
      toast({
        title: "Formatting Failed",
        description: error instanceof Error ? error.message : 'Please check your WSDL syntax',
        variant: "destructive"
      });
    }
  }, [state.input, state.options, formatWsdl, calculateStats, toast]);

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
        description: "Please format WSDL first",
        variant: "destructive"
      });
      return;
    }

    try {
      await copyToClipboard(state.output);
      toast({
        title: "Copied to Clipboard",
        description: "Formatted WSDL copied successfully"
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
        description: "Please format WSDL first",
        variant: "destructive"
      });
      return;
    }

    const blob = new Blob([state.output], { type: 'application/wsdl+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.wsdl';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: "Formatted WSDL downloaded successfully"
    });
  }, [state.output, toast]);

  const handleLoadExample = useCallback((example: typeof WSDL_FORMATTER_EXAMPLES[0]) => {
    setState(prev => ({ ...prev, input: example.input, output: '', error: null }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleOptionChange = useCallback((option: keyof WsdlFormatterState['options'], value: any) => {
    setState(prev => ({
      ...prev,
      options: { ...prev.options, [option]: value }
    }));
  }, [setState]);

  const handleInputChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, input: value, output: '', error: null }));
  }, [setState]);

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
              <label htmlFor="indentSize" className="text-sm font-medium">Indent Size</label>
              <input
                id="indentSize"
                type="number"
                min="1"
                max="8"
                value={state.options.indentSize}
                onChange={(e) => handleOptionChange('indentSize', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="indentType" className="text-sm font-medium">Indent Type</label>
              <select
                id="indentType"
                value={state.options.indentType}
                onChange={(e) => handleOptionChange('indentType', e.target.value as 'spaces' | 'tabs')}
                className="w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="spaces">Spaces</option>
                <option value="tabs">Tabs</option>
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="lineBreak" className="text-sm font-medium">Line Break</label>
              <select
                id="lineBreak"
                value={state.options.lineBreak}
                onChange={(e) => handleOptionChange('lineBreak', e.target.value as 'lf' | 'crlf' | 'cr')}
                className="w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="lf">LF (Unix)</option>
                <option value="crlf">CRLF (Windows)</option>
                <option value="cr">CR (Mac)</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="sortElements"
                checked={state.options.sortElements}
                onChange={(e) => handleOptionChange('sortElements', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="sortElements" className="text-sm font-medium">Sort Elements</label>
            </div>
          </div>

          {/* Boolean Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="preserveComments"
                checked={state.options.preserveComments}
                onChange={(e) => handleOptionChange('preserveComments', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="preserveComments" className="text-sm font-medium">Preserve Comments</label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="preserveWhitespace"
                checked={state.options.preserveWhitespace}
                onChange={(e) => handleOptionChange('preserveWhitespace', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="preserveWhitespace" className="text-sm font-medium">Preserve Whitespace</label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button onClick={handleFormat} disabled={state.isProcessing || !state.input.trim()}>
              {state.isProcessing ? 'Formatting...' : 'Format WSDL'}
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
            {WSDL_FORMATTER_EXAMPLES.map((example, index) => (
              <Button
                key={index}
                variant="outline"
                onClick={() => handleLoadExample(example)}
              >
                Load: {example.name}
              </Button>
            ))}
          </div>

          {/* Statistics */}
          {state.output && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800">Input Size</h4>
                <p className="text-2xl font-bold text-blue-900">{state.stats.inputSize.toLocaleString()} bytes</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800">Output Size</h4>
                <p className="text-2xl font-bold text-green-900">{state.stats.outputSize.toLocaleString()} bytes</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-semibold text-purple-800">Processing Time</h4>
                <p className="text-2xl font-bold text-purple-900">{state.stats.processingTime.toFixed(2)} ms</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Input WSDL</CardTitle>
            <CardDescription>Enter or paste your WSDL content below</CardDescription>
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
                  accept=".wsdl,.xml"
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
                placeholder="Enter your WSDL content here..."
                className="min-h-[300px] font-mono"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Formatted WSDL</CardTitle>
            <CardDescription>Formatted WSDL output</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button onClick={handleCopyOutput} disabled={!state.output}>
                  Copy Output
                </Button>
                <Button onClick={handleDownloadOutput} variant="outline" disabled={!state.output}>
                  Download WSDL
                </Button>
              </div>
              <div className="bg-background border rounded-lg p-4">
                <pre className="whitespace-pre-wrap font-mono text-sm">
                  {state.output || 'Format WSDL to see output...'}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}