import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, Code } from 'lucide-react';

interface XmlMinifierProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface XmlMinifierState {
  input: string;
  output: string;
  options: {
    removeComments: boolean;
    removeWhitespace: boolean;
    removeLineBreaks: boolean;
    preserveCDATA: boolean;
  };
  isProcessing: boolean;
  error: string | null;
  stats: {
    inputSize: number;
    outputSize: number;
    compressionRatio: number;
    processingTime: number;
  };
}

const XML_MINIFIER_DEFAULTS: XmlMinifierState = {
  input: '',
  output: '',
  options: {
    removeComments: true,
    removeWhitespace: true,
    removeLineBreaks: true,
    preserveCDATA: true,
  },
  isProcessing: false,
  error: null,
  stats: {
    inputSize: 0,
    outputSize: 0,
    compressionRatio: 0,
    processingTime: 0,
  }
};

const XML_MINIFIER_EXAMPLES = [
  {
    name: 'Formatted XML',
    input: `<root>
  <element>value</element>
  <another>text</another>
</root>`
  },
  {
    name: 'XML with Comments',
    input: `<?xml version="1.0" encoding="UTF-8"?>
<!-- This is a comment -->
<root>
  <!-- Another comment -->
  <element>value</element>
</root>`
  }
];

export default function XmlMinifier({ tool }: XmlMinifierProps) {
  const [state, setState] = useState<XmlMinifierState>(XML_MINIFIER_DEFAULTS);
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

  const minifyXml = useCallback((xmlString: string, options: XmlMinifierState['options']): string => {
    try {
      // Parse to ensure valid XML
      const doc = parseXml(xmlString);
      const serializer = new XMLSerializer();
      let minified = serializer.serializeToString(doc);

      // Apply minification options
      if (options.removeComments) {
        // Remove XML comments
        minified = minified.replace(/<!--[\s\S]*?-->/g, '');
      }

      if (options.removeWhitespace) {
        // Remove unnecessary whitespace
        minified = minified.replace(/\s+/g, ' ');
      }

      if (options.removeLineBreaks) {
        // Remove line breaks
        minified = minified.replace(/> </g, '><').trim();
      }

      // Preserve CDATA sections if requested
      if (!options.preserveCDATA) {
        minified = minified.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
      }

      return minified;
    } catch (error) {
      throw new Error(`XML minification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [parseXml]);

  const calculateStats = useCallback((input: string, output: string, processingTime: number): XmlMinifierState['stats'] => {
    const inputSize = input.length;
    const outputSize = output.length;
    const compressionRatio = inputSize > 0 ? ((inputSize - outputSize) / inputSize) * 100 : 0;

    return {
      inputSize,
      outputSize,
      compressionRatio,
      processingTime
    };
  }, []);

  const handleMinify = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter XML content to minify', output: '' }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const result = minifyXml(state.input, state.options);
      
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
        title: "XML Minified Successfully",
        description: `Compressed from ${state.stats.inputSize} to ${state.stats.outputSize} bytes (${state.stats.compressionRatio.toFixed(1)}% reduction)`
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
  }, [state.input, state.options, minifyXml, calculateStats, toast]);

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
        description: "Please minify XML first",
        variant: "destructive"
      });
      return;
    }

    try {
      await copyToClipboard(state.output);
      toast({
        title: "Copied to Clipboard",
        description: "Minified XML copied successfully"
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
        description: "Please minify XML first",
        variant: "destructive"
      });
      return;
    }

    const blob = new Blob([state.output], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'minified.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: "Minified XML downloaded successfully"
    });
  }, [state.output, toast]);

  const handleLoadExample = useCallback((example: typeof XML_MINIFIER_EXAMPLES[0]) => {
    setState(prev => ({ ...prev, input: example.input, output: '', error: null }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleOptionChange = useCallback((option: keyof XmlMinifierState['options'], value: any) => {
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
                <Button onClick={handleMinify}>Retry</Button>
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
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="removeComments"
                checked={state.options.removeComments}
                onChange={(e) => handleOptionChange('removeComments', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="removeComments">Remove Comments</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="removeWhitespace"
                checked={state.options.removeWhitespace}
                onChange={(e) => handleOptionChange('removeWhitespace', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="removeWhitespace">Remove Whitespace</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="removeLineBreaks"
                checked={state.options.removeLineBreaks}
                onChange={(e) => handleOptionChange('removeLineBreaks', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="removeLineBreaks">Remove Line Breaks</Label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="preserveCDATA"
                checked={state.options.preserveCDATA}
                onChange={(e) => handleOptionChange('preserveCDATA', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="preserveCDATA">Preserve CDATA</Label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button onClick={handleMinify} disabled={state.isProcessing || !state.input.trim()}>
              {state.isProcessing ? 'Minifying...' : 'Minify XML'}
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
            {XML_MINIFIER_EXAMPLES.map((example, index) => (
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800">Input Size</h4>
                <p className="text-2xl font-bold text-blue-900">{state.stats.inputSize.toLocaleString()} bytes</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800">Output Size</h4>
                <p className="text-2xl font-bold text-green-900">{state.stats.outputSize.toLocaleString()} bytes</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-semibold text-purple-800">Compression</h4>
                <p className="text-2xl font-bold text-purple-900">{state.stats.compressionRatio.toFixed(1)}%</p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h4 className="font-semibold text-orange-800">Time</h4>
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
            <CardTitle>Minified XML</CardTitle>
            <CardDescription>Minified XML output</CardDescription>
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
                  {state.output || 'Minify XML to see output...'}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}