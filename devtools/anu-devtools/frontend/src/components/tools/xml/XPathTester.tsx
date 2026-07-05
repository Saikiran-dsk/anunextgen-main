import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, Code, Eye, Search, Database } from 'lucide-react';

interface XPathTesterProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface XPathTesterState {
  input: string;
  xpathQuery: string;
  results: any[];
  isProcessing: boolean;
  error: string | null;
  stats: {
    elements: number;
    attributes: number;
    processingTime: number;
  };
}

const XPATH_TESTER_DEFAULTS: XPathTesterState = {
  input: '',
  xpathQuery: '',
  results: [],
  isProcessing: false,
  error: null,
  stats: {
    elements: 0,
    attributes: 0,
    processingTime: 0
  }
};

const XPATH_TESTER_EXAMPLES = [
  {
    name: 'Simple XML with XPath',
    input: `<catalog>
  <book id="bk101">
    <title>XML Developer's Guide</title>
    <author>Gambardella, Matthew</author>
    <price>44.95</price>
  </book>
  <book id="bk102">
    <title>Midnight Rain</title>
    <author>Ralls, Kim</author>
    <price>5.95</price>
  </book>
</catalog>`,
    query: '//book/title'
  },
  {
    name: 'XML with Attributes',
    input: `<root>
  <element name="first" value="1">Content 1</element>
  <element name="second" value="2">Content 2</element>
  <element name="third" value="3">Content 3</element>
</root>`,
    query: '//element[@name="second"]'
  }
];

export default function XPathTester({ tool }: XPathTesterProps) {
  const [state, setState] = useState<XPathTesterState>(XPATH_TESTER_DEFAULTS);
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

  const evaluateXPath = useCallback((xmlString: string, xpath: string): any[] => {
    try {
      const doc = parseXml(xmlString);
      const result = doc.evaluate(xpath, doc, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      
      const results: any[] = [];
      for (let i = 0; i < result.snapshotLength; i++) {
        const node = result.snapshotItem(i);
        if (node) {
          results.push({
            type: node.nodeType === Node.ELEMENT_NODE ? 'element' : 'text',
            name: node.nodeName,
            value: node.textContent,
            attributes: node.nodeType === Node.ELEMENT_NODE ? getAttributes(node as Element) : {},
            path: getNodePath(node)
          });
        }
      }
      
      return results;
    } catch (error) {
      throw new Error(`XPath evaluation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [parseXml]);

  const getAttributes = useCallback((element: Element): any => {
    const attributes: any = {};
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i];
      attributes[attr.name] = attr.value;
    }
    return attributes;
  }, []);

  const getNodePath = useCallback((node: Node): string => {
    if (node.nodeType === Node.DOCUMENT_NODE) {
      return '/';
    }
    
    const pathParts: string[] = [];
    let currentNode: Node | null = node;
    
    while (currentNode && currentNode.nodeType !== Node.DOCUMENT_NODE) {
      if (currentNode.nodeType === Node.ELEMENT_NODE) {
        const element = currentNode as Element;
        const siblings = element.parentNode?.childNodes || [];
        let index = 1;
        
        for (let i = 0; i < siblings.length; i++) {
          if (siblings[i] === element) {
            break;
          }
          if (siblings[i].nodeType === Node.ELEMENT_NODE && siblings[i].nodeName === element.nodeName) {
            index++;
          }
        }
        
        pathParts.unshift(`${element.nodeName}[${index}]`);
      }
      
      currentNode = currentNode.parentNode;
    }
    
    return '/' + pathParts.join('/');
  }, []);

  const calculateStats = useCallback((doc: Document): XPathTesterState['stats'] => {
    const elements = doc.getElementsByTagName('*').length;
    const attributes = Array.from(doc.querySelectorAll('*')).reduce((acc, el) => acc + el.attributes.length, 0);
    
    return {
      elements,
      attributes,
      processingTime: 0 // Will be set in handleTest
    };
  }, []);

  const handleTest = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter XML content to test', results: [] }));
      return;
    }

    if (!state.xpathQuery.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter an XPath query', results: [] }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const results = evaluateXPath(state.input, state.xpathQuery);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      // Parse document for stats
      let stats = { elements: 0, attributes: 0, processingTime };
      try {
        const doc = parseXml(state.input);
        stats = calculateStats(doc);
        stats.processingTime = processingTime;
      } catch (error) {
        // Ignore parsing errors for stats calculation
      }
      
      setState(prev => ({
        ...prev,
        results,
        isProcessing: false,
        error: null,
        stats
      }));
      
      toast({
        title: "XPath Test Completed",
        description: `Found ${results.length} matching nodes in ${processingTime.toFixed(2)}ms`
      });
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while evaluating XPath',
        results: []
      }));
      
      toast({
        title: "XPath Test Failed",
        description: error instanceof Error ? error.message : 'Please check your XPath query',
        variant: "destructive"
      });
    }
  }, [state.input, state.xpathQuery, evaluateXPath, calculateStats, parseXml, toast]);

  const handleClear = useCallback(() => {
    setState(prev => ({
      ...prev,
      input: '',
      xpathQuery: '',
      results: [],
      error: null
    }));
    toast({
      title: "Cleared",
      description: "Input and results cleared"
    });
  }, [toast]);

  const handleCopyResults = useCallback(async () => {
    if (state.results.length === 0) {
      toast({
        title: "Nothing to Copy",
        description: "Please run an XPath test first",
        variant: "destructive"
      });
      return;
    }

    try {
      const resultsText = state.results.map((result, index) => 
        `Result ${index + 1}:\nType: ${result.type}\nName: ${result.name}\nValue: ${result.value}\nPath: ${result.path}\nAttributes: ${JSON.stringify(result.attributes, null, 2)}`
      ).join('\n\n');
      
      await copyToClipboard(resultsText);
      toast({
        title: "Copied to Clipboard",
        description: "XPath results copied successfully"
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard",
        variant: "destructive"
      });
    }
  }, [state.results, copyToClipboard, toast]);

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

  const handleLoadExample = useCallback((example: typeof XPATH_TESTER_EXAMPLES[0]) => {
    setState(prev => ({ 
      ...prev, 
      input: example.input, 
      xpathQuery: example.query || '',
      results: [],
      error: null 
    }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleInputChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, input: value, results: [], error: null }));
  }, [setState]);

  const handleXPathChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, xpathQuery: value, results: [], error: null }));
  }, [setState]);

  const renderResults = () => {
    if (state.results.length === 0 && !state.error) {
      return (
        <div className="text-center text-gray-500 py-8">
          <p>Enter XML content and XPath query to test...</p>
        </div>
      );
    }

    if (state.error) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-semibold mb-2">Error</h3>
          <p className="text-red-700">{state.error}</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={handleCopyResults}>
            Copy Results
          </Button>
        </div>
        <div className="space-y-4">
          {state.results.map((result, index) => (
            <div key={index} className="bg-background border rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-blue-800 mb-2">Result {index + 1}</h4>
                  <div className="space-y-1 text-sm">
                    <div><span className="font-medium">Type:</span> {result.type}</div>
                    <div><span className="font-medium">Name:</span> {result.name}</div>
                    <div><span className="font-medium">Value:</span> {result.value || '(empty)'}</div>
                    <div><span className="font-medium">Path:</span> {result.path}</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-green-800 mb-2">Attributes</h4>
                  {Object.keys(result.attributes).length > 0 ? (
                    <div className="space-y-1 text-sm">
                      {Object.entries(result.attributes).map(([key, value]) => (
                        <div key={key}>
                          <span className="font-medium">{key}:</span> {value as string}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No attributes</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle>{tool.name}</CardTitle>
          <CardDescription>{tool.description}</CardDescription>
        </CardHeader>
        <CardContent>
          {/* XPath Query Input */}
          <div className="space-y-4 mb-6">
            <div className="flex gap-2">
              <div className="flex-1">
                <label htmlFor="xpathQuery" className="block text-sm font-medium mb-2">XPath Query</label>
                <Input
                  id="xpathQuery"
                  value={state.xpathQuery}
                  onChange={(e) => handleXPathChange(e.target.value)}
                  placeholder="//book/title or //element[@name='value']"
                  className="font-mono"
                />
              </div>
              <div className="flex gap-2 mt-6">
                <Button onClick={handleTest} disabled={state.isProcessing || !state.input.trim() || !state.xpathQuery.trim()}>
                  {state.isProcessing ? 'Testing...' : 'Test XPath'}
                </Button>
                <Button onClick={handleClear} variant="outline">
                  Clear
                </Button>
              </div>
            </div>
          </div>

          {/* Examples */}
          <div className="flex flex-wrap gap-2 mb-6">
            {XPATH_TESTER_EXAMPLES.map((example, index) => (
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
          {state.results.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800">Elements</h4>
                <p className="text-2xl font-bold text-blue-900">{state.stats.elements}</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800">Attributes</h4>
                <p className="text-2xl font-bold text-green-900">{state.stats.attributes}</p>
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
            <CardTitle>XPath Results</CardTitle>
            <CardDescription>Results of XPath query evaluation</CardDescription>
          </CardHeader>
          <CardContent>
            {renderResults()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}