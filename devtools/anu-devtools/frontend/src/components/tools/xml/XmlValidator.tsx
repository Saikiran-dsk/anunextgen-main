import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface XmlValidatorProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface XmlValidatorState {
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
    elements: number;
    attributes: number;
    processingTime: number;
  };
}

const XML_VALIDATOR_DEFAULTS: XmlValidatorState = {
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
    elements: 0,
    attributes: 0,
    processingTime: 0
  }
};

const XML_VALIDATOR_EXAMPLES = [
  {
    name: 'Valid XML',
    input: `<root>
  <element>value</element>
  <another>text</another>
</root>`
  },
  {
    name: 'Invalid XML',
    input: `<root>
  <element>value</element>
  <another>text</another>
</roo>`
  }
];

export default function XmlValidator({ tool }: XmlValidatorProps) {
  const [state, setState] = useState<XmlValidatorState>(XML_VALIDATOR_DEFAULTS);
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

  const validateXml = useCallback((xmlString: string): XmlValidatorState['validationResult'] => {
    try {
      const doc = parseXml(xmlString);
      
      // Basic validation checks
      const errors: string[] = [];
      const warnings: string[] = [];
      const info: string[] = [];
      
      // Check for well-formedness
      const elements = doc.getElementsByTagName('*');
      const rootElement = doc.documentElement;
      
      if (!rootElement) {
        errors.push('No root element found');
      } else {
        info.push(`Root element: ${rootElement.tagName}`);
      }
      
      // Check for duplicate attributes
      for (let i = 0; i < elements.length; i++) {
        const element = elements[i];
        const attributes = element.attributes;
        const attrNames = new Set<string>();
        
        for (let j = 0; j < attributes.length; j++) {
          const attr = attributes[j];
          if (attrNames.has(attr.name)) {
            errors.push(`Duplicate attribute '${attr.name}' in element <${element.tagName}>`);
          }
          attrNames.add(attr.name);
        }
      }
      
      // Check for empty root
      if (rootElement && rootElement.childNodes.length === 0) {
        warnings.push('Root element is empty');
      }
      
      // Check for text nodes in root
      let hasTextInRoot = false;
      for (let i = 0; i < rootElement.childNodes.length; i++) {
        if (rootElement.childNodes[i].nodeType === Node.TEXT_NODE) {
          const text = rootElement.childNodes[i].textContent?.trim();
          if (text && text.length > 0) {
            hasTextInRoot = true;
            break;
          }
        }
      }
      
      if (hasTextInRoot) {
        warnings.push('Text content found directly in root element');
      }
      
      // Calculate statistics
      const elementCount = elements.length;
      const attributeCount = Array.from(elements).reduce((acc, el) => acc + el.attributes.length, 0);
      
      info.push(`Total elements: ${elementCount}`);
      info.push(`Total attributes: ${attributeCount}`);
      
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
  }, [parseXml]);

  const calculateStats = useCallback((doc: Document): XmlValidatorState['stats'] => {
    const elements = doc.getElementsByTagName('*').length;
    const attributes = Array.from(doc.querySelectorAll('*')).reduce((acc, el) => acc + el.attributes.length, 0);
    
    return {
      elements,
      attributes,
      processingTime: 0 // Will be set in handleValidate
    };
  }, []);

  const handleValidate = useCallback(async () => {
    if (!state.input.trim()) {
      setState(prev => ({ 
        ...prev, 
        error: 'Please enter XML content to validate',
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
      
      const validationResult = validateXml(state.input);
      
      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      // Parse document for stats if valid
      let stats = { elements: 0, attributes: 0, processingTime };
      if (validationResult.isValid) {
        try {
          const doc = parseXml(state.input);
          stats = calculateStats(doc);
          stats.processingTime = processingTime;
        } catch (error) {
          // Ignore parsing errors for stats calculation
        }
      }
      
      setState(prev => ({
        ...prev,
        validationResult,
        isProcessing: false,
        error: null,
        stats
      }));
      
      if (validationResult.isValid) {
        toast({
          title: "XML Validation Successful",
          description: `Valid XML with ${validationResult.info.length} info messages`
        });
      } else {
        toast({
          title: "XML Validation Failed",
          description: `${validationResult.errors.length} errors found`,
          variant: "destructive"
        });
      }
      
    } catch (error) {
      setState(prev => ({
        ...prev,
        isProcessing: false,
        error: error instanceof Error ? error.message : 'An error occurred while validating XML',
        validationResult: {
          isValid: false,
          errors: [],
          warnings: [],
          info: []
        }
      }));
      
      toast({
        title: "Validation Failed",
        description: error instanceof Error ? error.message : 'Please check your XML syntax',
        variant: "destructive"
      });
    }
  }, [state.input, validateXml, calculateStats, parseXml, toast]);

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

  const handleLoadExample = useCallback((example: typeof XML_VALIDATOR_EXAMPLES[0]) => {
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
          <p>Validate XML to see results...</p>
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
                {validationResult.isValid ? 'Valid XML' : 'Invalid XML'}
              </h4>
              <p className="text-sm text-gray-600">
                {validationResult.isValid 
                  ? 'XML document is well-formed and valid'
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
        {state.stats.elements > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              {state.isProcessing ? 'Validating...' : 'Validate XML'}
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
            {XML_VALIDATOR_EXAMPLES.map((example, index) => (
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
            <CardTitle>Validation Results</CardTitle>
            <CardDescription>XML validation output and analysis</CardDescription>
          </CardHeader>
          <CardContent>
            {renderValidationResult()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}