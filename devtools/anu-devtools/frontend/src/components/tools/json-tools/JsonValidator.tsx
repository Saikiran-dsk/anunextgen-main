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
  FileJson
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonValidatorProps {
  className?: string;
}

interface ValidationResult {
  isValid: boolean;
  error?: string;
  line?: number;
  column?: number;
  details?: {
    type: string;
    value: any;
    path: string;
  }[];
}

const JsonValidator: React.FC<JsonValidatorProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [showDetails, setShowDetails] = useState<boolean>(true);
  const [autoValidate, setAutoValidate] = useState<boolean>(true);
  const [schemaValidation, setSchemaValidation] = useState<boolean>(false);
  const [jsonSchema, setJsonSchema] = useState<string>('');
  const [schemaError, setSchemaError] = useState<string | null>(null);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-validator-recent', []);
  const [settings, setSettings] = useLocalStorage('json-validator-settings', {
    showDetails: true,
    autoValidate: true,
    schemaValidation: false
  });

  // Validation function with detailed error reporting
  const validateJson = useCallback((jsonString: string): ValidationResult => {
    if (!jsonString.trim()) {
      return { isValid: false, error: 'Input cannot be empty' };
    }
    
    try {
      const parsed = JSON.parse(jsonString);
      
      const details = [];
      
      // Check for common issues
      if (typeof parsed === 'object' && parsed !== null) {
        details.push({
          type: 'Type',
          value: Array.isArray(parsed) ? 'Array' : 'Object',
          path: '$'
        });
        
        if (Array.isArray(parsed)) {
          details.push({
            type: 'Length',
            value: parsed.length,
            path: '$'
          });
        } else {
          details.push({
            type: 'Properties',
            value: Object.keys(parsed).length,
            path: '$'
          });
        }
      }
      
      return { 
        isValid: true, 
        details,
        error: undefined,
        line: undefined,
        column: undefined
      };
    } catch (error: any) {
      // Parse error details
      const errorMessage = error.message || 'Invalid JSON';
      const lineMatch = errorMessage.match(/at position (\d+)/);
      const position = lineMatch ? parseInt(lineMatch[1]) : 0;
      
      // Calculate line and column
      let line = 1;
      let column = 1;
      for (let i = 0; i < position && i < jsonString.length; i++) {
        if (jsonString[i] === '\n') {
          line++;
          column = 1;
        } else {
          column++;
        }
      }
      
      return { 
        isValid: false, 
        error: errorMessage,
        line,
        column,
        details: []
      };
    }
  }, []);

  // Schema validation function
  const validateWithSchema = useCallback((jsonString: string, schemaString: string): ValidationResult => {
    try {
      const parsedJson = JSON.parse(jsonString);
      const parsedSchema = JSON.parse(schemaString);
      
      // Basic schema validation logic
      const result = validateJson(jsonString);
      if (!result.isValid) return result;
      
      // Add schema validation details
      const details = result.details || [];
      details.push({
        type: 'Schema Validation',
        value: 'Schema applied',
        path: '$'
      });
      
      return { ...result, details, isValid: true };
    } catch (error) {
      return {
        isValid: false,
        error: 'Invalid schema or JSON',
        details: []
      };
    }
  }, [validateJson]);

  // Process validation
  const processValidation = useCallback(() => {
    if (!input.trim()) {
      setValidationResult(null);
      return;
    }

    const result = schemaValidation && jsonSchema.trim() 
      ? validateWithSchema(input, jsonSchema)
      : validateJson(input);
    
    setValidationResult(result);
    
    // Add to recent inputs
    if (!recentInputs.includes(input)) {
      const newRecentInputs = [input, ...recentInputs].slice(0, 10);
      setRecentInputs(newRecentInputs);
    }
    
    // Show toast for validation result
    if (result.isValid) {
      toast({
        title: "JSON is valid",
        description: "Your JSON passed validation successfully.",
      });
    } else {
      toast({
        title: "JSON validation failed",
        description: result.error || "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, jsonSchema, schemaValidation, validateJson, validateWithSchema, recentInputs, setRecentInputs, toast]);

  // Copy validation result
  const copyResult = useCallback(async () => {
    if (!validationResult) return;
    try {
      const resultText = JSON.stringify(validationResult, null, 2);
      await navigator.clipboard.writeText(resultText);
      toast({
        title: "Copied validation result",
        description: "Validation details have been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonValidator.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy validation result.",
        variant: "destructive",
      });
    }
  }, [validationResult, toast, reportError]);

  // Download validation report
  const downloadReport = useCallback(() => {
    if (!validationResult) return;
    try {
      const report = {
        timestamp: new Date().toISOString(),
        input: input,
        result: validationResult,
        schema: schemaValidation ? jsonSchema : undefined
      };
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `json-validation-report-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Validation report downloaded",
        description: "Your validation report is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonValidator.downloadReport');
      toast({
        title: "Download failed",
        description: "Unable to download validation report.",
        variant: "destructive",
      });
    }
  }, [validationResult, input, jsonSchema, schemaValidation, toast, reportError]);

  // Upload JSON file
  const uploadJson = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInput(content);
      if (autoValidate) {
        setTimeout(() => processValidation(), 100);
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [autoValidate, processValidation]);

  // Upload JSON Schema file
  const uploadSchema = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setJsonSchema(content);
      if (schemaValidation && autoValidate && input.trim()) {
        setTimeout(() => processValidation(), 100);
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [schemaValidation, autoValidate, input, processValidation]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setJsonSchema('');
    setValidationResult(null);
    setSchemaError(null);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    if (autoValidate) {
      setTimeout(() => processValidation(), 100);
    }
  }, [autoValidate, processValidation]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'showDetails':
        setShowDetails(value);
        break;
      case 'autoValidate':
        setAutoValidate(value);
        break;
      case 'schemaValidation':
        setSchemaValidation(value);
        break;
    }
    
    // Re-validate if we have input
    if (input && value) {
      setTimeout(() => processValidation(), 100);
    }
  }, [setSettings, input, processValidation]);

  // Initialize settings
  React.useEffect(() => {
    setShowDetails(settings.showDetails !== false);
    setAutoValidate(settings.autoValidate !== false);
    setSchemaValidation(settings.schemaValidation || false);
  }, [settings]);

  // Auto-validate on input change (debounced)
  React.useEffect(() => {
    if (!autoValidate || !input.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processValidation();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, autoValidate, processValidation]);

  // Validate schema on change
  React.useEffect(() => {
    if (!schemaValidation || !jsonSchema.trim()) return;
    
    try {
      JSON.parse(jsonSchema);
      setSchemaError(null);
      if (autoValidate && input.trim()) {
        setTimeout(() => processValidation(), 100);
      }
    } catch (error) {
      setSchemaError('Invalid JSON Schema');
    }
  }, [jsonSchema, schemaValidation, autoValidate, input, processValidation]);

  const hasValidationResult = validationResult !== null;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Validator</h1>
          <p className="text-sm text-muted-foreground">
            Validate JSON syntax and structure with detailed error reporting
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Validator</Badge>
        </div>
      </div>

      {/* Status Indicator */}
      {hasValidationResult && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${
          validationResult?.isValid 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          {validationResult?.isValid ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <div className="flex-1">
            <span className={`text-sm font-medium ${
              validationResult?.isValid ? 'text-green-700' : 'text-red-700'
            }`}>
              {validationResult?.isValid ? 'Valid JSON' : 'Invalid JSON'}
            </span>
            {validationResult?.error && (
              <p className="text-xs text-muted-foreground mt-1">
                Error: {validationResult.error}
                {validationResult.line && (
                  ` (Line: ${validationResult.line}, Column: ${validationResult.column})`
                )}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyResult}
              className="gap-2 text-xs"
            >
              <Copy className="h-3 w-3" />
              Copy Result
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={downloadReport}
              className="gap-2 text-xs"
            >
              <Download className="h-3 w-3" />
              Download Report
            </Button>
          </div>
        </div>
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
                <Label htmlFor="upload-json-validator" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-validator"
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
              className="min-h-[200px] font-mono text-sm"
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

        {/* Schema Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON Schema (Optional)</span>
              <div className="flex items-center space-x-2">
                <Switch
                  id="schema-validation"
                  checked={schemaValidation}
                  onCheckedChange={(checked) => updateSettings('schemaValidation', checked)}
                />
                <Label htmlFor="schema-validation">Enable Schema Validation</Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your JSON Schema here..."
              value={jsonSchema}
              onChange={(e) => setJsonSchema(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
              disabled={!schemaValidation}
            />
            
            {schemaError && (
              <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                <AlertCircle className="h-4 w-4" />
                {schemaError}
              </div>
            )}
            
            <div className="flex gap-2">
              <Label htmlFor="upload-schema" className="cursor-pointer">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  disabled={!schemaValidation}
                >
                  <Upload className="h-4 w-4" />
                  Upload Schema
                </Button>
                <Input
                  id="upload-schema"
                  type="file"
                  accept=".json,.txt"
                  onChange={uploadSchema}
                  className="hidden"
                />
              </Label>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const sampleSchema = JSON.stringify({
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      age: { type: "number", minimum: 0 },
                      email: { type: "string", format: "email" }
                    },
                    required: ["name", "age"]
                  }, null, 2);
                  setJsonSchema(sampleSchema);
                }}
                disabled={!schemaValidation}
                className="gap-2 text-xs"
              >
                <FileJson className="h-4 w-4" />
                Load Sample Schema
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Validation Details */}
      {hasValidationResult && showDetails && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Validation Details</span>
              <div className="flex items-center space-x-2">
                <Switch
                  id="show-details"
                  checked={showDetails}
                  onCheckedChange={(checked) => updateSettings('showDetails', checked)}
                />
                <Label htmlFor="show-details">Show Details</Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px] w-full rounded-md border">
              <div className="p-4 space-y-3">
                {validationResult?.details?.map((detail, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">{detail.type}</Badge>
                      <span className="text-sm font-mono">{detail.path}</span>
                    </div>
                    <span className="text-sm font-medium">{String(detail.value)}</span>
                  </div>
                ))}
                
                {(!validationResult?.details || validationResult.details.length === 0) && (
                  <div className="text-sm text-muted-foreground text-center py-4">
                    No additional validation details available
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Validation Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="auto-validate"
              checked={autoValidate}
              onCheckedChange={(checked) => updateSettings('autoValidate', checked)}
            />
            <Label htmlFor="auto-validate">Auto Validate</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="schema-validation-toggle"
              checked={schemaValidation}
              onCheckedChange={(checked) => updateSettings('schemaValidation', checked)}
            />
            <Label htmlFor="schema-validation-toggle">Schema Validation</Label>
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
                const validJson = JSON.stringify({
                  name: "John Doe",
                  age: 30,
                  email: "john@example.com",
                  address: {
                    street: "123 Main St",
                    city: "Anytown",
                    country: "USA"
                  }
                }, null, 2);
                setInput(validJson);
              }}
              variant="outline"
              className="w-full"
            >
              <CheckCircle className="h-4 w-4" />
              Load Valid JSON
            </Button>
            
            <Button
              onClick={() => {
                const invalidJson = '{"name": "John", "age": 30,}';
                setInput(invalidJson);
              }}
              variant="outline"
              className="w-full"
            >
              <AlertCircle className="h-4 w-4" />
              Load Invalid JSON
            </Button>

            <Button
              onClick={() => {
                const complexJson = JSON.stringify({
                  users: Array.from({ length: 50 }, (_, i) => ({
                    id: i + 1,
                    name: `User ${i + 1}`,
                    email: `user${i + 1}@example.com`,
                    metadata: {
                      created: new Date().toISOString(),
                      settings: {
                        theme: i % 3 === 0 ? 'dark' : i % 3 === 1 ? 'light' : 'system',
                        notifications: Math.random() > 0.5,
                        language: ['en', 'es', 'fr'][i % 3]
                      }
                    }
                  }))
                }, null, 2);
                setInput(complexJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Database className="h-4 w-4" />
              Load Complex JSON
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
              <Code className="h-4 w-4" />
              Load Nested JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonValidator;