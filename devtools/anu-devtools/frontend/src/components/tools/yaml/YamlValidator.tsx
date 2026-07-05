import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface YamlValidatorProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface YamlValidatorState {
  input: string;
  validationResult: {
    isValid: boolean | null;
    errors: string[];
    warnings: string[];
    info: string[];
  };
  isProcessing: boolean;
  error: string | null;
  stats: {
    lines: number;
    objects: number;
    arrays: number;
    processingTime: number;
  };
}

const YAML_VALIDATOR_DEFAULTS: YamlValidatorState = {
  input: '',
  validationResult: {
    isValid: null,
    errors: [],
    warnings: [],
    info: []
  },
  isProcessing: false,
  error: null,
  stats: {
    lines: 0,
    objects: 0,
    arrays: 0,
    processingTime: 0
  }
};

const YAML_VALIDATOR_EXAMPLES = [
  {
    name: 'Valid YAML',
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
    name: 'Invalid YAML',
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
  }
];

export default function YamlValidator({ tool }: YamlValidatorProps) {
  const [state, setState] = useState<YamlValidatorState>(YAML_VALIDATOR_DEFAULTS);
  const { toast } = useToast();
  const { uploadFile } = useFileUpload();
  const { copyToClipboard, pasteFromClipboard } = useClipboard();

  const parseYaml = useCallback((yamlString: string): any => {
    try {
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

  const validateYaml = useCallback((yamlString: string): YamlValidatorState['validationResult'] => {
    try {
      const data = parseYaml(yamlString);
      
      // Basic validation checks
      const errors: string[] = [];
      const warnings: string[] = [];
      const info: string[] = [];
      
      // Check for well-formedness
      const lines = yamlString.split('\n');
      
      // Check indentation consistency
      let lastIndent = -1;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('#')) continue;
        
        const indent = lines[i].length - line.length;
        
        if (lastIndent !== -1 && indent % 2 !== 0 && indent > 0) {
          warnings.push(`Line ${i + 1}: Inconsistent indentation (should be multiple of 2)`);
        }
        lastIndent = indent;
      }
      
      // Check for duplicate keys
      const keyCounts = new Map<string, number>();
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        
        const colonIndex = trimmed.indexOf(':');
        if (colonIndex !== -1) {
          const key = trimmed.substring(0, colonIndex).trim();
          keyCounts.set(key, (keyCounts.get(key) || 0) + 1);
        }
      }
      
      for (const [key, count] of keyCounts.entries()) {
        if (count > 1) {
          warnings.push(`Duplicate key found: "${key}" appears ${count} times`);
        }
      }
      
      // Check for empty values
      let emptyValues = 0;
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        
        const colonIndex = trimmed.indexOf(':');
        if (colonIndex !== -1) {
          const value = trimmed.substring(colonIndex + 1).trim();
          if (value === '' || value === ':') {
            emptyValues++;
          }
        }
      }
      
      if (emptyValues > 0) {
        warnings.push(`${emptyValues} empty values found`);
      }
      
      // Calculate statistics
      const lineCount = lines.length;
      const objectCount = (yamlString.match(/:\s*$/gm) || []).length;
      const arrayCount = (yamlString.match(/- /g) || []).length;
      
      info.push(`Total lines: ${lineCount}`);
      info.push(`Objects: ${objectCount}`);
      info.push(`Arrays: ${arrayCount}`);
      
      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        info
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [error instanceof Error ? error.message : 'Unknown validation error'],
        warnings: [],
        info: []
      };
    }
  }, [parseYaml]);

  const calculateStats = useCallback((yamlString: string): YamlValidatorState['stats'] => {
    const lines = yamlString.split('\n').length;
    const objects = (yamlString.match(/:\s*$/gm) || []).length;
    const arrays = (yamlString.match(/- /g) || []).length;
    
    return {
      lines,
      objects,
      arrays,
      processingTime: 0 // Will be set in handleValidate
    };
  }, []);

  const handleValidate = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ 
        ...prev, 
        error: 'Please enter YAML content to validate',
        validationResult: {
          isValid: null,
          errors: [],
          warnings: [],
          info: []
        }
      }));
      return;
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const startTime = performance.now();
      
      const validationResult = validateYaml(state.input);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      // Calculate stats
      let stats = { lines: 0, objects: 0, arrays: 0, processingTime };
      stats = calculateStats(state.input);
      stats.processingTime = processingTime;
      
      setState(prev => ({
        ...prev,
        validationResult,
        isProcessing: false,
        error: null,
        stats
      }));
      
      if (validationResult.isValid) {
        toast({
          title: "YAML Validation Successful",
          description: `Valid YAML with ${validationResult.info.length} info messages`
        });
      } else {
        toast({
          title: "YAML Validation Failed",
          description: `${validationResult.errors.length} errors found`,
          variant: "destructive"
        });
      }
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while validating YAML',
        validationResult: {
          isValid: false,
          errors: [],
          warnings: [],
          info: []
        }
      }));
      
      toast({
        title: "Validation Failed",
        description: error instanceof Error ? error.message : 'Please check your YAML syntax',
        variant: "destructive"
      });
    }
  }, [state.input, validateYaml, calculateStats, toast]);

  const handleClear = useCallback(() => {
    setState(prev => ({
      ...prev,
      input: '',
      validationResult: {
        isValid: null,
        errors: [],
        warnings: [],
        info: []
      },
      error: null
    }));
    toast({
      title: "Cleared",
      description: "Input and validation results cleared"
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

  const handleLoadExample = useCallback((example: typeof YAML_VALIDATOR_EXAMPLES[0]) => {
    setState(prev => ({ 
      ...prev, 
      input: example.input, 
      validationResult: {
        isValid: null,
        errors: [],
        warnings: [],
        info: []
      },
      error: null 
    }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [toast]);

  const handleInputChange = useCallback((value: string) => {
    setState(prev => ({ 
      ...prev, 
      input: value,
      validationResult: {
        isValid: null,
        errors: [],
        warnings: [],
        info: []
      },
      error: null 
    }));
  }, [setState]);

  const renderValidationResult = () => {
    const { validationResult } = state;
    
    if (validationResult.isValid === null) {
      return (
        <div className="text-center text-gray-500 py-8">
          <p>Validate YAML to see results...</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Summary */}
        <div className={`p-4 rounded-lg ${
          validationResult.isValid 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center gap-3">
            {validationResult.isValid ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <XCircle className="h-6 w-6 text-red-600" />
            )}
            <div>
              <h4 className="font-semibold">
                {validationResult.isValid ? 'Valid YAML' : 'Invalid YAML'}
              </h4>
              <p className="text-sm text-gray-600">
                {validationResult.isValid 
                  ? 'YAML document is well-formed and valid'
                  : `${validationResult.errors.length} error(s) found`
                }
              </p>
            </div>
          </div>
        </div>

        {/* Errors */}
        {validationResult.errors.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-red-800">Errors</h4>
            <div className="space-y-2">
              {validationResult.errors.map((error, index) => (
                <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <span className="text-red-800">{error}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Warnings */}
        {validationResult.warnings.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-yellow-800">Warnings</h4>
            <div className="space-y-2">
              {validationResult.warnings.map((warning, index) => (
                <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <span className="text-yellow-800">{warning}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info */}
        {validationResult.info.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-blue-800">Information</h4>
            <div className="space-y-2">
              {validationResult.info.map((info, index) => (
                <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <span className="text-blue-800">{info}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Statistics */}
        {state.stats.lines > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800">Lines</h4>
              <p className="text-2xl font-bold text-blue-900">{state.stats.lines}</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800">Objects</h4>
              <p className="text-2xl font-bold text-green-900">{state.stats.objects}</p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800">Arrays</h4>
              <p className="text-2xl font-bold text-purple-900">{state.stats.arrays}</p>
            </div>
          </div>
        )}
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
                <Button onClick={handleValidate}>Retry</Button>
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
            <Button onClick={handleValidate} disabled={state.isProcessing || !state.input.trim()}>
              {state.isProcessing ? 'Validating...' : 'Validate YAML'}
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
            {YAML_VALIDATOR_EXAMPLES.map((example, index) => (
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
            <CardTitle>Validation Results</CardTitle>
            <CardDescription>YAML validation output and analysis</CardDescription>
          </CardHeader>
          <CardContent>
            {renderValidationResult()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}