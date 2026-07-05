import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, Eye, Search } from 'lucide-react';

interface XmlViewerProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface XmlViewerState {
  input: string;
  treeData: any;
  searchQuery: string;
  isProcessing: boolean;
  error: string | null;
  stats: {
    elements: number;
    attributes: number;
    textNodes: number;
    depth: number;
  };
}

const XML_VIEWER_DEFAULTS: XmlViewerState = {
  input: '',
  treeData: null,
  searchQuery: '',
  isProcessing: false,
  error: null,
  stats: {
    elements: 0,
    attributes: 0,
    textNodes: 0,
    depth: 0
  }
};

const XML_VIEWER_EXAMPLES = [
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

export default function XmlViewer({ tool }: XmlViewerProps) {
  const [state, setState] = useState<XmlViewerState>(XML_VIEWER_DEFAULTS);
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

  const buildTreeData = useCallback((node: Node, depth: number = 0): any => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const children: any[] = [];
      
      // Process child nodes
      for (let i = 0; i < element.childNodes.length; i++) {
        const child = element.childNodes[i];
        if (child.nodeType === Node.ELEMENT_NODE || child.nodeType === Node.TEXT_NODE) {
          children.push(buildTreeData(child, depth + 1));
        }
      }
      
      // Get attributes
      const attributes: { [key: string]: string } = {};
      if (element.attributes) {
        for (let i = 0; i < element.attributes.length; i++) {
          const attr = element.attributes[i];
          attributes[attr.name] = attr.value;
        }
      }
      
      return {
        type: 'element',
        name: element.tagName,
        attributes,
        children,
        depth,
        text: element.textContent?.trim() || ''
      };
    } else if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) {
        return {
          type: 'text',
          content: text,
          depth
        };
      }
    }
    
    return null;
  }, []);

  const calculateStats = useCallback((doc: Document): XmlViewerState['stats'] => {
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
    
    const depth = calculateMaxDepth(doc.documentElement);
    
    return {
      elements,
      attributes,
      textNodes,
      depth
    };
  }, []);

  const calculateMaxDepth = useCallback((element: Element, currentDepth: number = 0): number => {
    let maxDepth = currentDepth;
    for (let i = 0; i < element.children.length; i++) {
      const childDepth = calculateMaxDepth(element.children[i], currentDepth + 1);
      maxDepth = Math.max(maxDepth, childDepth);
    }
    return maxDepth;
  }, []);

  const handleParse = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter XML content to parse', treeData: null }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const doc = parseXml(state.input);
      const treeData = buildTreeData(doc.documentElement);
      const stats = calculateStats(doc);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      setState(prev => ({
        ...prev,
        treeData,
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
        treeData: null
      }));
      
      toast({
        title: "Parsing Failed",
        description: error instanceof Error ? error.message : 'Please check your XML syntax',
        variant: "destructive"
      });
    }
  }, [state.input, parseXml, buildTreeData, calculateStats, toast]);

  const handleClear = useCallback(() => {
    setState(prev => ({
      ...prev,
      input: '',
      treeData: null,
      error: null
    }));
    toast({
      title: "Cleared",
      description: "Input and tree cleared"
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

  const handleLoadExample = useCallback((example: typeof XML_VIEWER_EXAMPLES[0]) => {
    setState(prev => ({ ...prev, input: example.input, treeData: null, error: null }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleInputChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, input: value, treeData: null, error: null }));
  }, [setState]);

  const handleSearchChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, searchQuery: value }));
  }, [setState]);

  const renderTreeNode = useCallback((node: any, index: number) => {
    if (!node) return null;

    if (node.type === 'element') {
      return (
        <div key={index} className="ml-4 border-l-2 border-gray-200 pl-4">
          <div className="flex items-center gap-2">
            <span className="text-blue-600 font-mono font-semibold"><{node.name}></span>
            {Object.keys(node.attributes).length > 0 && (
              <span className="text-gray-600 text-sm">
                {Object.entries(node.attributes).map(([key, value]) => `${key}="${value}"`).join(' ')}
              </span>
            )}
          </div>
          {node.text && (
            <div className="ml-4 text-gray-700 font-mono text-sm">"{node.text}"</div>
          )}
          {node.children.map((child: any, childIndex: number) => renderTreeNode(child, childIndex))}
          <div className="text-blue-600 font-mono font-semibold"></{node.name}></div>
        </div>
      );
    } else if (node.type === 'text') {
      return (
        <div key={index} className="ml-4 text-gray-700 font-mono text-sm">"{node.content}"</div>
      );
    }
    
    return null;
  }, []);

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
            {XML_VIEWER_EXAMPLES.map((example, index) => (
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
          {state.treeData && (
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
                <h4 className="font-semibold text-orange-800">Depth</h4>
                <p className="text-2xl font-bold text-orange-900">{state.stats.depth}</p>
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
            <CardTitle>XML Tree View</CardTitle>
            <CardDescription>Interactive tree view of XML structure</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search in tree..."
                    value={state.searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <Button onClick={handleParse} disabled={!state.input.trim()}>
                  <Eye className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
              </div>
              <div className="bg-background border rounded-lg p-4 max-h-[500px] overflow-auto">
                {state.treeData ? (
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600 mb-2">Tree Structure:</div>
                    {renderTreeNode(state.treeData, 0)}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Parse XML to see tree view...</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}