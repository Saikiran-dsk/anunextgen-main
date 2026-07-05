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
  FileJson,
  ShieldCheck,
  ShieldX,
  FileSearch,
  ListChecks
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonSchemaValidatorProps {
  className?: string;
}

interface ValidationResult {
  isValid: boolean;
  errors: Array<{
    path: string;
    message: string;
    code: string;
  }>;
  warnings: Array<{
    path: string;
    message: string;
    code: string;
  }>;
  stats: {
    totalChecks: number;
    passedChecks: number;
    failedChecks: number;
  };
}

const JsonSchemaValidator: React.FC<JsonSchemaValidatorProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [jsonInput, setJsonInput] = useState<string>('');
  const [schemaInput, setSchemaInput] = useState<string>('');
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [showDetails, setShowDetails] = useState<boolean>(true);
  const [showWarnings, setShowWarnings] = useState<boolean>(true);
  const [strictMode, setStrictMode] = useState<boolean>(false);
  const [allowAdditionalProperties, setAllowAdditionalProperties] = useState<boolean>(true);
  const [validateFormat, setValidateFormat] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentJsonInputs, setRecentJsonInputs] = useLocalStorage<string[]>('json-schema-validator-json-recent', []);
  const [recentSchemaInputs, setRecentSchemaInputs] = useLocalStorage<string[]>('json-schema-validator-schema-recent', []);
  const [settings, setSettings] = useLocalStorage('json-schema-validator-settings', {
    showDetails: true,
    showWarnings: true,
    strictMode: false,
    allowAdditionalProperties: true,
    validateFormat: true
  });

  // Simple JSON Schema validation logic
  const validateJsonSchema = useCallback((jsonString: string, schemaString: string): ValidationResult => {
    if (!jsonString.trim() || !schemaString.trim()) {
      return {
        isValid: false,
        errors: [{ path: '$', message: 'Both JSON and Schema must be provided', code: 'MISSING_INPUT' }],
        warnings: [],
        stats: { totalChecks: 0, passedChecks: 0, failedChecks: 1 }
      };
    }
    
    try {
      const json = JSON.parse(jsonString);
      const schema = JSON.parse(schemaString);
      
      const errors: Array<{ path: string; message: string; code: string }> = [];
      const warnings: Array<{ path: string; message: string; code: string }> = [];
      
      // Basic validation logic
      const validateNode = (data: any, schemaNode: any, path: string = '$') => {
        const totalChecks = 0;
        let passedChecks = 0;
        let failedChecks = 0;

        // Type validation
        if (schemaNode.type) {
          const expectedType = schemaNode.type;
          const actualType = Array.isArray(data) ? 'array' : typeof data;
          
          if (expectedType !== actualType) {
            errors.push({
              path,
              message: `Expected type '${expectedType}', got '${actualType}'`,
              code: 'TYPE_MISMATCH'
            });
            failedChecks++;
          } else {
            passedChecks++;
          }
        }

        // Required properties validation
        if (schemaNode.required && Array.isArray(schemaNode.required)) {
          schemaNode.required.forEach((prop: string) => {
            if (!(prop in data)) {
              errors.push({
                path: `${path}.${prop}`,
                message: `Required property '${prop}' is missing`,
                code: 'MISSING_REQUIRED'
              });
              failedChecks++;
            } else {
              passedChecks++;
            }
          });
        }

        // Properties validation
        if (schemaNode.properties && typeof data === 'object' && data !== null) {
          Object.keys(schemaNode.properties).forEach(prop => {
            if (prop in data) {
              validateNode(data[prop], schemaNode.properties[prop], `${path}.${prop}`);
            }
          });

          // Additional properties validation
          if (!allowAdditionalProperties && schemaNode.properties) {
            const allowedProps = Object.keys(schemaNode.properties);
            Object.keys(data).forEach(prop => {
              if (!allowedProps.includes(prop)) {
                warnings.push({
                  path: `${path}.${prop}`,
                  message: `Additional property '${prop}' not allowed by schema`,
                  code: 'ADDITIONAL_PROPERTY'
                });
              }
            });
          }
        }

        // Array validation
        if (Array.isArray(data) && schemaNode.items) {
          data.forEach((item, index) => {
            validateNode(item, schemaNode.items, `${path}[${index}]`);
          });
        }

        // String format validation
        if (typeof data === 'string' && schemaNode.format && validateFormat) {
          const format = schemaNode.format;
          let isValidFormat = true;
          let formatMessage = '';

          switch (format) {
            case 'email':
              isValidFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data);
              formatMessage = 'Invalid email format';
              break;
            case 'uri':
              try {
                new URL(data);
                isValidFormat = true;
              } catch {
                isValidFormat = false;
                formatMessage = 'Invalid URI format';
              }
              break;
            case 'date':
              isValidFormat = /^\d{4}-\d{2}-\d{2}$/.test(data);
              formatMessage = 'Invalid date format (expected YYYY-MM-DD)';
              break;
            case 'date-time':
              isValidFormat = !isNaN(Date.parse(data));
              formatMessage = 'Invalid date-time format';
              break;
            default:
              // For other formats, just warn
              warnings.push({
                path,
                message: `Unknown format '${format}'`,
                code: 'UNKNOWN_FORMAT'
              });
          }

          if (!isValidFormat) {
            errors.push({
              path,
              message: formatMessage,
              code: 'FORMAT_VIOLATION'
            });
            failedChecks++;
          } else {
            passedChecks++;
          }
        }

        // Number validation
        if (typeof data === 'number') {
          if (schemaNode.minimum !== undefined && data < schemaNode.minimum) {
            errors.push({
              path,
              message: `Value ${data} is less than minimum ${schemaNode.minimum}`,
              code: 'MINIMUM_VIOLATION'
            });
            failedChecks++;
          } else if (schemaNode.maximum !== undefined && data > schemaNode.maximum) {
            errors.push({
              path,
              message: `Value ${data} is greater than maximum ${schemaNode.maximum}`,
              code: 'MAXIMUM_VIOLATION'
            });
            failedChecks++;
          } else {
            passedChecks++;
          }
        }

        return { totalChecks: totalChecks + passedChecks + failedChecks, passedChecks, failedChecks };
      };

      const stats = validateNode(json, schema);
      
      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        stats
      };
    } catch (error) {
      reportError(error as Error, 'JsonSchemaValidator.validateJsonSchema');
      return {
        isValid: false,
        errors: [{ path: '$', message: 'Invalid JSON or Schema syntax', code: 'PARSE_ERROR' }],
        warnings: [],
        stats: { totalChecks: 0, passedChecks: 0, failedChecks: 1 }
      };
    }
  }, [allowAdditionalProperties, validateFormat, reportError]);

  // Process validation
  const processValidation = useCallback(() => {
    if (!jsonInput.trim() || !schemaInput.trim()) {
      setValidationResult(null);
      return;
    }

    const result = validateJsonSchema(jsonInput, schemaInput);
    setValidationResult(result);
    
    // Add to recent inputs
    if (!recentJsonInputs.includes(jsonInput)) {
      const newRecentJsonInputs = [jsonInput, ...recentJsonInputs].slice(0, 10);
      setRecentJsonInputs(newRecentJsonInputs);
    }
    
    if (!recentSchemaInputs.includes(schemaInput)) {
      const newRecentSchemaInputs = [schemaInput, ...recentSchemaInputs].slice(0, 10);
      setRecentSchemaInputs(newRecentSchemaInputs);
    }
    
    if (result.isValid) {
      toast({
        title: "JSON Schema validation successful",
        description: `All ${result.stats.passedChecks} checks passed.`,
      });
    } else {
      toast({
        title: "JSON Schema validation failed",
        description: `${result.errors.length} validation errors found.`,
        variant: "destructive",
      });
    }
  }, [jsonInput, schemaInput, validateJsonSchema, recentJsonInputs, setRecentJsonInputs, recentSchemaInputs, setRecentSchemaInputs, toast]);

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
      reportError(error as Error, 'JsonSchemaValidator.copyResult');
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
        jsonInput,
        schemaInput,
        result: validationResult
      };
      
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `json-schema-validation-report-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Validation report downloaded",
        description: "Your validation report is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonSchemaValidator.downloadReport');
      toast({
        title: "Download failed",
        description: "Unable to download validation report.",
        variant: "destructive",
      });
    }
  }, [validationResult, jsonInput, schemaInput, toast, reportError]);

  // Upload JSON file
  const uploadJson = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setJsonInput(content);
      if (schemaInput.trim()) {
        setTimeout(() => processValidation(), 100);
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [schemaInput, processValidation]);

  // Upload Schema file
  const uploadSchema = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setSchemaInput(content);
      if (jsonInput.trim()) {
        setTimeout(() => processValidation(), 100);
      }
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [jsonInput, processValidation]);

  // Clear all
  const clearAll = useCallback(() => {
    setJsonInput('');
    setSchemaInput('');
    setValidationResult(null);
  }, []);

  // Load recent JSON input
  const loadRecentJsonInput = useCallback((recentInput: string) => {
    setJsonInput(recentInput);
    if (schemaInput.trim()) {
      setTimeout(() => processValidation(), 100);
    }
  }, [schemaInput, processValidation]);

  // Load recent Schema input
  const loadRecentSchemaInput = useCallback((recentInput: string) => {
    setSchemaInput(recentInput);
    if (jsonInput.trim()) {
      setTimeout(() => processValidation(), 100);
    }
  }, [jsonInput, processValidation]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'showDetails':
        setShowDetails(value);
        break;
      case 'showWarnings':
        setShowWarnings(value);
        break;
      case 'strictMode':
        setStrictMode(value);
        break;
      case 'allowAdditionalProperties':
        setAllowAdditionalProperties(value);
        break;
      case 'validateFormat':
        setValidateFormat(value);
        break;
    }
    
    // Re-validate if we have both inputs
    if (jsonInput.trim() && schemaInput.trim()) {
      setTimeout(() => processValidation(), 100);
    }
  }, [setSettings, jsonInput, schemaInput, processValidation]);

  // Initialize settings
  React.useEffect(() => {
    setShowDetails(settings.showDetails !== false);
    setShowWarnings(settings.showWarnings !== false);
    setStrictMode(settings.strictMode || false);
    setAllowAdditionalProperties(settings.allowAdditionalProperties !== false);
    setValidateFormat(settings.validateFormat !== false);
  }, [settings]);

  // Auto-validate on input change (debounced)
  React.useEffect(() => {
    if (!jsonInput.trim() || !schemaInput.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processValidation();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [jsonInput, schemaInput, processValidation]);

  const hasValidationResult = validationResult !== null;
  const hasErrors = hasValidationResult && validationResult.errors.length > 0;
  const hasWarnings = hasValidationResult && validationResult.warnings.length > 0;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Schema Validator</h1>
          <p className="text-sm text-muted-foreground">
            Validate JSON against JSON Schema with detailed error reporting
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
            <ShieldCheck className="h-4 w-4 text-green-600" />
          ) : (
            <ShieldX className="h-4 w-4 text-red-600" />
          )}
          <div className="flex-1">
            <span className={`text-sm font-medium ${
              validationResult?.isValid ? 'text-green-700' : 'text-red-700'
            }`}>
              {validationResult?.isValid ? 'Schema validation passed' : 'Schema validation failed'}
            </span>
            <p className="text-xs text-muted-foreground mt-1">
              {validationResult?.stats.totalChecks} checks: {validationResult?.stats.passedChecks} passed, {validationResult?.stats.failedChecks} failed
              {hasWarnings && `, ${validationResult.warnings.length} warnings`}
            </p>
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
        {/* JSON Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON Data</span>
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
                <Label htmlFor="upload-json-schema" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-schema"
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
              placeholder="Paste your JSON data here..."
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
            />
            
            {/* Recent JSON Inputs */}
            {recentJsonInputs.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Recent JSON Inputs</Label>
                <div className="flex flex-wrap gap-2">
                  {recentJsonInputs.map((recentInput, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => loadRecentJsonInput(recentInput)}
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

        {/* Schema Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>JSON Schema</span>
              <div className="flex gap-2">
                <Label htmlFor="upload-schema-validator" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Schema
                  </Button>
                  <Input
                    id="upload-schema-validator"
                    type="file"
                    accept=".json,.txt"
                    onChange={uploadSchema}
                    className="hidden"
                  />
                </Label>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your JSON Schema here..."
              value={schemaInput}
              onChange={(e) => setSchemaInput(e.target.value)}
              className="min-h-[200px] font-mono text-sm"
            />
            
            {/* Recent Schema Inputs */}
            {recentSchemaInputs.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Recent Schema Inputs</Label>
                <div className="flex flex-wrap gap-2">
                  {recentSchemaInputs.map((recentInput, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => loadRecentSchemaInput(recentInput)}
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
      </div>

      {/* Validation Details */}
      {hasValidationResult && showDetails && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Validation Details</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDetails(!showDetails)}
                  className="gap-2 text-xs"
                >
                  {showDetails ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {showDetails ? 'Hide' : 'Show'} Details
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Errors */}
              {hasErrors && (
                <div>
                  <Label className="text-sm font-semibold mb-2 block text-red-600">Errors ({validationResult.errors.length})</Label>
                  <div className="space-y-2">
                    {validationResult.errors.map((error, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded">
                        <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono bg-red-200 text-red-800 px-2 py-1 rounded">{error.code}</span>
                            <span className="text-xs text-gray-600">Path: {error.path}</span>
                          </div>
                          <p className="text-sm text-red-700">{error.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warnings */}
              {hasWarnings && showWarnings && (
                <div>
                  <Label className="text-sm font-semibold mb-2 block text-yellow-600">Warnings ({validationResult.warnings.length})</Label>
                  <div className="space-y-2">
                    {validationResult.warnings.map((warning, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                        <FileSearch className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono bg-yellow-200 text-yellow-800 px-2 py-1 rounded">{warning.code}</span>
                            <span className="text-xs text-gray-600">Path: {warning.path}</span>
                          </div>
                          <p className="text-sm text-yellow-700">{warning.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No errors or warnings */}
              {!hasErrors && (!hasWarnings || !showWarnings) && (
                <div className="text-center py-8 text-green-600">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm font-medium">No validation issues found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Validation Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="show-details"
              checked={showDetails}
              onCheckedChange={(checked) => updateSettings('showDetails', checked)}
            />
            <Label htmlFor="show-details">Show Details</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-warnings"
              checked={showWarnings}
              onCheckedChange={(checked) => updateSettings('showWarnings', checked)}
            />
            <Label htmlFor="show-warnings">Show Warnings</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="strict-mode"
              checked={strictMode}
              onCheckedChange={(checked) => updateSettings('strictMode', checked)}
            />
            <Label htmlFor="strict-mode">Strict Mode</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="allow-additional-properties"
              checked={allowAdditionalProperties}
              onCheckedChange={(checked) => updateSettings('allowAdditionalProperties', checked)}
            />
            <Label htmlFor="allow-additional-properties">Allow Additional Properties</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="validate-format"
              checked={validateFormat}
              onCheckedChange={(checked) => updateSettings('validateFormat', checked)}
            />
            <Label htmlFor="validate-format">Validate Format</Label>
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
                const userJson = JSON.stringify({
                  id: 1,
                  name: "John Doe",
                  email: "john@example.com",
                  age: 30,
                  active: true
                }, null, 2);
                setJsonInput(userJson);
              }}
              variant="outline"
              className="w-full"
            >
              <FileJson className="h-4 w-4" />
              Load User JSON
            </Button>
            
            <Button
              onClick={() => {
                const userSchema = JSON.stringify({
                  type: "object",
                  required: ["id", "name", "email"],
                  properties: {
                    id: { type: "integer" },
                    name: { type: "string" },
                    email: { type: "string", format: "email" },
                    age: { type: "integer", minimum: 0, maximum: 120 },
                    active: { type: "boolean" }
                  }
                }, null, 2);
                setSchemaInput(userSchema);
              }}
              variant="outline"
              className="w-full"
            >
              <ShieldCheck className="h-4 w-4" />
              Load User Schema
            </Button>

            <Button
              onClick={() => {
                const productJson = JSON.stringify({
                  id: "prod-123",
                  name: "Laptop",
                  price: 999.99,
                  category: "Electronics",
                  inStock: true,
                  tags: ["computer", "gaming", "work"]
                }, null, 2);
                setJsonInput(productJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Database className="h-4 w-4" />
              Load Product JSON
            </Button>

            <Button
              onClick={() => {
                const productSchema = JSON.stringify({
                  type: "object",
                  required: ["id", "name", "price", "category"],
                  properties: {
                    id: { type: "string" },
                    name: { type: "string" },
                    price: { type: "number", minimum: 0 },
                    category: { type: "string" },
                    inStock: { type: "boolean" },
                    tags: { type: "array", items: { type: "string" } }
                  }
                }, null, 2);
                setSchemaInput(productSchema);
              }}
              variant="outline"
              className="w-full"
            >
              <ShieldCheck className="h-4 w-4" />
              Load Product Schema
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonSchemaValidator;