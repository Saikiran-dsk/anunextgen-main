import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, Code, Eye, Settings } from 'lucide-react';

interface YamlFormatterProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface YamlFormatterState {
  input: string;
  output: string;
  options: {
    indentSize: number;
    indentType: 'spaces' | 'tabs';
    sortKeys: boolean;
    quoteStrings: boolean;
    lineWidth: number;
    arrayStyle: 'block' | 'flow';
  };
  isProcessing: boolean;
  error: string | null;
  stats: {
    inputSize: number;
    outputSize: number;
    processingTime: number;
    lines: number;
    objects: number;
    arrays: number;
  };
}

const YAML_FORMATTER_DEFAULTS: YamlFormatterState = {
  input: '',
  output: '',
  options: {
    indentSize: 2,
    indentType: 'spaces',
    sortKeys: false,
    quoteStrings: false,
    lineWidth: 80,
    arrayStyle: 'block'
  },
  isProcessing: false,
  error: null,
  stats: {
    inputSize: 0,
    outputSize: 0,
    processingTime: 0,
    lines: 0,
    objects: 0,
    arrays: 0
  }
};

const YAML_FORMATTER_EXAMPLES = [
  {
    name: 'Simple YAML',
    input: `name: John Doe
age: 30
address:
street: 123 Main St
city: Anytown
country: USA
hobbies:
- reading
- hiking
- coding`
  },
  {
    name: 'Complex YAML',
    input: `services:
  web:
    image: nginx:latest
    ports:
    - "80:80"
    - "443:443"
    environment:
      NODE_ENV: production
      DEBUG: false
  database:
    image: postgres:13
    environment:
      POSTGRES_DB: myapp
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - db_data:/var/lib/postgresql/data
volumes:
  db_data:`
  }
];

export default function YamlFormatter({ tool }: YamlFormatterProps) {
  const [state, setState] = useState<YamlFormatterState>(YAML_FORMATTER_DEFAULTS);
  const { toast } = useToast();
  const { uploadFile } = useFileUpload();
  const { copyToClipboard, pasteFromClipboard } = useClipboard();

  const parseYaml = useCallback((yamlString: string): any => {
    try {
      // Simple YAML parser for basic formatting
      // In a real implementation, you'd use a library like js-yaml
      return parseYamlSimple(yamlString);
    } catch (error) {
      throw new Error(`Invalid YAML syntax: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, []);

  const parseYamlSimple = useCallback((yamlString: string): any => {
    const lines = yamlString.split('\n');
    const result: any = {};
    let currentObject = result;
    let stack: any[] = [result];
    let indentStack: number[] = [0];

    for (let line of lines) {
      line = line.replace(/#.*/, '').trim(); // Remove comments
      if (!line) continue;

      const indent = line.length - line.replace(/^\s+/, '').length;
      const content = line.trim();

      // Handle array items
      if (content.startsWith('- ')) {
        const value = content.substring(2).trim();
        const parent = stack[stack.length - 1];
        const keys = Object.keys(parent);
        const lastKey = keys[keys.length - 1];
        
        if (!parent[lastKey]) {
          parent[lastKey] = [];
        }
        if (typeof parent[lastKey] === 'string') {
          parent[lastKey] = [parent[lastKey]];
        }
        parent[lastKey].push(value);
        continue;
      }

      // Handle key-value pairs
      const colonIndex = content.indexOf(':');
      if (colonIndex !== -1) {
        const key = content.substring(0, colonIndex).trim();
        const value = content.substring(colonIndex + 1).trim();

        // Adjust stack based on indentation
        while (indentStack.length > 0 && indent <= indentStack[indentStack.length - 1]) {
          stack.pop();
          indentStack.pop();
        }

        const parent = stack[stack.length - 1];
        
        if (value === '' || value.endsWith(':')) {
          // Object
          parent[key] = {};
          stack.push(parent[key]);
          indentStack.push(indent);
        } else {
          // Value
          parent[key] = value;
        }
      }
    }

    return result;
  }, []);

  const formatYaml = useCallback((yamlString: string, options: YamlFormatterState['options']): string => {
    try {
      const data = parseYaml(yamlString);
      return formatYamlObject(data, options, 0);
    } catch (error) {
      throw new Error(`YAML formatting failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [parseYaml]);

  const formatYamlObject = useCallback((obj: any, options: YamlFormatterState['options'], depth: number): string => {
    const indent = options.indentType === 'spaces' ? ' '.repeat(options.indentSize) : '\t';
    const currentIndent = indent.repeat(depth);
    let result = '';

    const keys = Object.keys(obj);
    if (options.sortKeys) {
      keys.sort();
    }

    for (const key of keys) {
      const value = obj[key];
      const line = `${currentIndent}${key}:`;

      if (Array.isArray(value)) {
        if (value.length === 0) {
          result += `${line} []\n`;
        } else if (options.arrayStyle === 'flow') {
          const formattedArray = value.map(item => 
            typeof item === 'string' && options.quoteStrings ? `"${item}"` : String(item)
          ).join(', ');
          result += `${line} [${formattedArray}]\n`;
        } else {
          result += `${line}\n`;
          for (const item of value) {
            const itemValue = typeof item === 'string' && options.quoteStrings ? `"${item}"` : String(item);
            result += `${indent.repeat(depth + 1)}- ${itemValue}\n`;
          }
        }
      } else if (typeof value === 'object' && value !== null) {
        if (Object.keys(value).length === 0) {
          result += `${line} {}\n`;
        } else {
          result += `${line}\n${formatYamlObject(value, options, depth + 1)}`;
        }
      } else {
        const formattedValue = typeof value === 'string' && options.quoteStrings ? `"${value}"` : String(value);
        result += `${line} ${formattedValue}\n`;
      }
    }

    return result;
  }, []);

  const calculateStats = useCallback((input: string, output: string, processingTime: number): YamlFormatterState['stats'] => {
    const inputLines = input.split('\n').length;
    const outputLines = output.split('\n').length;
    
    // Count objects and arrays
    const objectRegex = /:\s*$/gm;
    const arrayRegex = /- /g;
    const objects = (output.match(objectRegex) || []).length;
    const arrays = (output.match(arrayRegex) || []).length;
    
    return {
      inputSize: input.length,
      outputSize: output.length,
      processingTime,
      lines: outputLines,
      objects,
      arrays
    };
  }, []);

  const handleFormat = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ ...prev, error: 'Please enter YAML content to format', output: '' }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const result = formatYaml(state.input, state.options);
      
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
        title: "YAML Formatted Successfully",
        description: `Formatted ${stats.objects} objects, ${stats.arrays} arrays in ${processingTime.toFixed(2)}ms`
      });
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while formatting YAML',
        output: ''
      }));
      
      toast({
        title: "Formatting Failed",
        description: error instanceof Error ? error.message : 'Please check your YAML syntax',
        variant: "destructive"
      });
    }
  }, [state.input, state.options, formatYaml, calculateStats, toast]);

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
        description: "Please format YAML first",
        variant: "destructive"
      });
      return;
    }

    try {
      await copyToClipboard(state.output);
      toast({
        title: "Copied to Clipboard",
        description: "Formatted YAML copied successfully"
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
        description: "Please format YAML first",
        variant: "destructive"
      });
      return;
    }

    const blob = new Blob([state.output], { type: 'application/x-yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.yaml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: "Formatted YAML downloaded successfully"
    });
  }, [state.output, toast]);

  const handleLoadExample = useCallback((example: typeof YAML_FORMATTER_EXAMPLES[0]) => {
    setState(prev => ({ ...prev, input: example.input, output: '', error: null }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleOptionChange = useCallback((option: keyof YamlFormatterState['options'], value: any) => {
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
              <label htmlFor="arrayStyle" className="text-sm font-medium">Array Style</label>
              <select
                id="arrayStyle"
                value={state.options.arrayStyle}
                onChange={(e) => handleOptionChange('arrayStyle', e.target.value as 'block' | 'flow')}
                className="w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="block">Block</option>
                <option value="flow">Flow</option>
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="lineWidth" className="text-sm font-medium">Line Width</label>
              <input
                id="lineWidth"
                type="number"
                min="40"
                max="120"
                value={state.options.lineWidth}
                onChange={(e) => handleOptionChange('lineWidth', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {/* Boolean Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="sortKeys"
                checked={state.options.sortKeys}
                onChange={(e) => handleOptionChange('sortKeys', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="sortKeys" className="text-sm font-medium">Sort Keys</label>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="quoteStrings"
                checked={state.options.quoteStrings}
                onChange={(e) => handleOptionChange('quoteStrings', e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label htmlFor="quoteStrings" className="text-sm font-medium">Quote Strings</label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button onClick={handleFormat} disabled={state.isProcessing || !state.input.trim()}>
              {state.isProcessing ? 'Formatting...' : 'Format YAML'}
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
            {YAML_FORMATTER_EXAMPLES.map((example, index) => (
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
            <CardTitle>Input YAML</CardTitle>
            <CardDescription>Enter or paste your YAML content below</CardDescription>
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
                  accept=".yaml,.yml"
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
                placeholder="Enter your YAML content here..."
                className="min-h-[300px] font-mono"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Formatted YAML</CardTitle>
            <CardDescription>Formatted YAML output</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button onClick={handleCopyOutput} disabled={!state.output}>
                  Copy Output
                </Button>
                <Button onClick={handleDownloadOutput} variant="outline" disabled={!state.output}>
                  Download YAML
                </Button>
              </div>
              <div className="bg-background border rounded-lg p-4">
                <pre className="whitespace-pre-wrap font-mono text-sm">
                  {state.output || 'Format YAML to see output...'}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}