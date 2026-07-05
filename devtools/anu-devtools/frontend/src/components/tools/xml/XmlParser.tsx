import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, Code, Eye, Database } from 'lucide-react';

interface XmlParserProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface XmlParserState {
  input: string;
  parsedData: any;
  outputFormat: 'json' | 'yaml' | 'csv';
  isProcessing: boolean;
  error: string | null;
  stats: {
    elements: number;
    attributes: number;
    textNodes: number;
    processingTime: number;
  };
}

const XML_PARSER_DEFAULTS: XmlParserState = {
  input: '',
  parsedData: null,
  outputFormat: 'json',
  isProcessing: false,
  error: null,
  stats: {
    elements: 0,
    attributes: 0,
    textNodes: 0,
    processingTime: 0
  }
};

const XML_PARSER_EXAMPLES = [
  {
    name: 'Simple XML',
    input: `<root>
  <element>value</element>
  <another>text</another>
</root>`
  },
  {
    name: 'XML with Attributes',
    input: `<catalog>
  <book id="bk101" category="cooking">
    <title>Everyday Italian</title>
    <author>Giada De Laurentiis</author>
    <price>30.00</price>
  </book>
  <book id="bk102" category="children">
    <title>Harry Potter</title>
    <author>J K. Rowling</author>
    <price>29.99</price>
  </book>
</catalog>`
  }
];

export default function XmlParser({ tool }: XmlParserProps) {
  const [state, setState] = useState<XmlParserState>(XML_PARSER_DEFAULTS);
  const { toast } = useToast();
  const { uploadFile } = useFileUpload();
  const { copyToClipboard, pasteFromClipboard } = useClipboard();

  const parseXml = useCallback((xmlString: string): Document => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');
    
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      throw new Error('Invalid XML syntax');
    }
    
    return doc;
  }, []);

  const xmlToJson = useCallback((node: Node): any => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const result: any = {};
      
      // Handle attributes
      if (element.attributes.length > 0) {
        result._attributes = {};
        for (let i = 0; i < element.attributes.length; i++) {
          const attr = element.attributes[i];
          result._attributes[attr.name] = attr.value;
        }
      }
      
      // Handle child nodes
      const children: any[] = [];
      for (let i = 0; i < element.childNodes.length; i++) {
        const child = element.childNodes[i];
        if (child.nodeType === Node.ELEMENT_NODE) {
          children.push(xmlToJson(child));
        } else if (child.nodeType === Node.TEXT_NODE) {
          const text = child.textContent?.trim();
          if (text) {
            children.push(text);
          }
        }
      }
      
      // Determine if this is a simple element with just text content
      if (children.length === 1 && typeof children[0] === 'string' && !result._attributes) {
        return children[0];
      }
      
      // Group elements by tag name
      const groupedChildren: any = {};
      children.forEach(child => {
        if (typeof child === 'object' && child !== null && !Array.isArray(child)) {
          const tagName = Object.keys(child)[0];
          if (groupedChildren[tagName]) {
            if (!Array.isArray(groupedChildren[tagName])) {
              groupedChildren[tagName] = [groupedChildren[tagName]];
            }
            groupedChildren[tagName].push(child[tagName]);
          } else {
            groupedChildren[tagName] = child[tagName];
          }
        }
      });
      
      return { [element.tagName]: { ...result._attributes, ...groupedChildren } };
    }
    
    return null;
  }, []);

  const jsonToYaml = useCallback((obj: any, indent: number = 0): string => {
    const spaces = '  '.repeat(indent);
    let yaml = '';
    
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'object' && value !== null) {
        yaml += `${spaces}${key}:\n`;
        yaml += jsonToYaml(value, indent + 1);
      } else {
        yaml += `${spaces}${key}: ${value}\n`;
      }
    }
    
    return yaml;
  }, []);

  const jsonToCsv = useCallback((obj: any): string => {
    const flatten = (obj: any, prefix: string = ''): any => {
      const flattened: any = {};
      
      for (const [key, value] of Object.entries(obj)) {
        const newKey = prefix ? `${prefix}.${key}` : key;
        
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          Object.assign(flattened, flatten(value, newKey));
        } else {
          flattened[newKey] = value;
        }
      }
      
      return flattened;
    };
    
    const flattened = flatten(obj);
    const headers = Object.keys(flattened);
    const values = Object.values(flattened);
    
    return `${headers.join(',')}\n${values.join(',')}`;
  }, []);

  const calculateStats = useCallback((doc: Document): XmlParserState['stats'] => {
    const elements = doc.getElementsByTagName('*').length;
    const attributes = Array.from(doc.querySelectorAll('*')).reduce((acc, el) => acc + el.attributes.length, 0);
    
    let textNodes = 0;
    const walker = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT);
    let node;
    while (node = walker.nextNode()) {
      if (node.textContent?.trim()) {
        textNodes++;
      }
    }
    
    return {
      elements,
      attributes,
      textNodes,
      processingTime: 0 // Will be set in handleParse
    };
  }, []);

  const handleParse = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter XML content to parse', parsedData: null }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const doc = parseXml(state.input);
      const jsonData = xmlToJson(doc.documentElement);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      const stats = calculateStats(doc);
      stats.processingTime = processingTime;
      
      setState(prev => ({
        ...prev,
        parsedData: jsonData,
        isProcessing: false,
        error: null,
        stats
      }));
      
      toast({
        title: "XML Parsed Successfully",
        description: `Parsed ${stats.elements} elements in ${processingTime.toFixed(2)}ms`
      });
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while parsing XML',
        parsedData: null
      }));
      
      toast({
        title: "Parsing Failed",
        description: error instanceof Error ? error.message : 'Please check your XML syntax',
        variant: "destructive"
      });
    }
  }, [state.input, parseXml, xmlToJson, calculateStats, toast]);

  const handleConvert = useCallback(async () => {
    if (!state.parsedData) {
      toast({
        title: "Nothing to Convert",
        description: "Please parse XML first",
        variant: "destructive"
      });
      return;
    }

    try {
      let convertedData: string;
      
      switch (state.outputFormat) {
        case 'json':
          convertedData = JSON.stringify(state.parsedData, null, 2);
          break;
        case 'yaml':
          convertedData = jsonToYaml(state.parsedData);
          break;
        case 'csv':
          convertedData = jsonToCsv(state.parsedData);
          break;
        default:
          convertedData = JSON.stringify(state.parsedData, null, 2);
      }
      
      await copyToClipboard(convertedData);
      
      toast({
        title: "Converted Successfully",
        description: `Converted to ${state.outputFormat.toUpperCase()} and copied to clipboard`
      });
    } catch (error) {
      toast({
        title: "Conversion Failed",
        description: "Unable to convert data",
        variant: "destructive"
      });
    }
  }, [state.parsedData, state.outputFormat, jsonToYaml, jsonToCsv, copyToClipboard, toast]);

  const handleClear = useCallback(() => {
    setState(prev => ({
      ...prev,
      input: '',
      parsedData: null,
      error: null
    }));
    toast({
      title: "Cleared",
      description: "Input and parsed data cleared"
    });
  }, [toast]);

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

  const handleLoadExample = useCallback((example: typeof XML_PARSER_EXAMPLES[0]) => {
    setState(prev => ({ ...prev, input: example.input, parsedData: null, error: null }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleInputChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, input: value, parsedData: null, error: null }));
  }, [setState]);

  const handleOutputFormatChange = useCallback((format: 'json' | 'yaml' | 'csv') => {
    setState(prev => ({ ...prev, outputFormat: format }));
  }, [setState]);

  const renderParsedData = () => {
    if (!state.parsedData) {
      return (
        <div className="text-center text-gray-500 py-8">
          <p>Parse XML to see structured data...</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={handleConvert}>
            Convert to {state.outputFormat.toUpperCase()}
          </Button>
          <select
            value={state.outputFormat}
            onChange={(e) => handleOutputFormatChange(e.target.value as 'json' | 'yaml' | 'csv')}
            className="px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="json">JSON</option>
            <option value="yaml">YAML</option>
            <option value="csv">CSV</option>
          </select>
        </div>
        <div className="bg-background border rounded-lg p-4">
          <pre className="whitespace-pre-wrap font-mono text-sm">
            {JSON.stringify(state.parsedData, null, 2)}
          </pre>
        </div>
      </div>
    );
  };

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
                <Button onClick={handleParse}>Retry</Button>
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
          {/* Actions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button onClick={handleParse} disabled={state.isProcessing || !state.input.trim()}>
              {state.isProcessing ? 'Parsing...' : 'Parse XML'}
            </Button>
            <Button onClick={handleClear} variant="outline">
              Clear
            </Button>
            <Button onClick={handlePasteInput} variant="outline">
              <Clipboard className="mr-2 h-4 w-4" />
              Paste
            </Button>
          </div>

          {/* Examples */}
          <div className="flex flex-wrap gap-2 mb-6">
            {XML_PARSER_EXAMPLES.map((example, index) => (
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
          {state.parsedData && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800">Elements</h4>
                <p className="text-2xl font-bold text-blue-900">{state.stats.elements}</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800">Attributes</h4>
                <p className="text-2xl font-bold text-green-900">{state.stats.attributes}</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-semibold text-purple-800">Text Nodes</h4>
                <p className="text-2xl font-bold text-purple-900">{state.stats.textNodes}</p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h4 className="font-semibold text-orange-800">Processing Time</h4>
                <p className="text-2xl font-bold text-orange-900">{state.stats.processingTime.toFixed(2)} ms</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

        <Card>
          <CardHeader>
            <CardTitle>Parsed Data</CardTitle>
            <CardDescription>Structured representation of XML data</CardDescription>
          </CardHeader>
          <CardContent>
            {renderParsedData()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}