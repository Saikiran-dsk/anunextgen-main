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
  FileCode,
  Table,
  Columns,
  List,
  Settings,
  Target,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonSchemaGeneratorProps {
  className?: string;
}

interface SchemaField {
  name: string;
  type: string;
  required: boolean;
  description?: string;
  example?: any;
  constraints?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    minimum?: number;
    maximum?: number;
    enum?: string[];
  };
}

interface SchemaStats {
  totalFields: number;
  requiredFields: number;
  optionalFields: number;
  fieldTypes: Record<string, number>;
}

const JsonSchemaGenerator: React.FC<JsonSchemaGeneratorProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<SchemaStats | null>(null);
  const [schemaVersion, setSchemaVersion] = useState<string>('2020-12');
  const [includeDescriptions, setIncludeDescriptions] = useState<boolean>(true);
  const [includeExamples, setIncludeExamples] = useState<boolean>(true);
  const [includeConstraints, setIncludeConstraints] = useState<boolean>(true);
  const [requiredFieldsOnly, setRequiredFieldsOnly] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-schema-recent', []);
  const [settings, setSettings] = useLocalStorage('json-schema-settings', {
    schemaVersion: '2020-12',
    includeDescriptions: true,
    includeExamples: true,
    includeConstraints: true,
    requiredFieldsOnly: false,
    showPreview: true,
    showStats: true
  });

  // Generate JSON Schema from sample data
  const generateSchema = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      const schema = {
        $schema: `https://json-schema.org/draft/${schemaVersion}/schema#`,
        type: 'object',
        title: 'Generated Schema',
        description: includeDescriptions ? 'Auto-generated JSON Schema from sample data' : undefined,
        properties: {},
        required: [],
        additionalProperties: false
      };
      
      const fieldStats: Record<string, number> = {};
      let totalFields = 0;
      let requiredFields = 0;
      
      const analyzeValue = (value: any, key?: string): any => {
        totalFields++;
        
        if (Array.isArray(value)) {
          if (value.length === 0) {
            return { type: 'array', items: {} };
          }
          
          // Determine array item type
          const itemTypes = new Set();
          value.forEach(item => {
            const itemType = typeof item;
            if (itemType === 'object' && item !== null) {
              if (Array.isArray(item)) {
                itemTypes.add('array');
              } else {
                itemTypes.add('object');
              }
            } else {
              itemTypes.add(itemType);
            }
          });
          
          let itemsSchema;
          if (itemTypes.size === 1) {
            const itemType = Array.from(itemTypes)[0];
            if (itemType === 'object') {
              itemsSchema = analyzeValue(value[0]);
            } else {
              itemsSchema = { type: itemType };
            }
          } else {
            itemsSchema = { type: Array.from(itemTypes) };
          }
          
          const schema = { type: 'array', items: itemsSchema };
          
          if (includeConstraints && value.length > 0) {
            schema.minItems = value.length;
          }
          
          return schema;
        } else if (typeof value === 'object' && value !== null) {
          const properties: any = {};
          const required: string[] = [];
          
          Object.keys(value).forEach(propKey => {
            const propValue = value[propKey];
            if (propValue !== undefined && propValue !== null) {
              properties[propKey] = analyzeValue(propValue, propKey);
              required.push(propKey);
            }
          });
          
          const objSchema = {
            type: 'object',
            properties,
            required: required.length > 0 ? required : undefined,
            additionalProperties: false
          };
          
          return objSchema;
        } else {
          const type = typeof value;
          fieldStats[type] = (fieldStats[type] || 0) + 1;
          
          let schema: any = { type };
          
          if (includeDescriptions && key) {
            schema.description = `Field: ${key}`;
          }
          
          if (includeExamples) {
            schema.example = value;
          }
          
          if (includeConstraints) {
            if (type === 'string') {
              schema.minLength = 0;
              schema.maxLength = value.length;
              
              // Add pattern for email-like strings
              if (value.includes('@') && value.includes('.')) {
                schema.pattern = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$';
              }
            } else if (type === 'number') {
              schema.minimum = value;
              schema.maximum = value;
            }
          }
          
          return schema;
        }
      };
      
      if (Array.isArray(parsed)) {
        // Handle array of objects
        if (parsed.length > 0 && typeof parsed[0] === 'object' && parsed[0] !== null) {
          const itemSchema = analyzeValue(parsed[0]);
          const arraySchema = {
            type: 'array',
            items: itemSchema,
            minItems: parsed.length,
            title: 'Array Schema'
          };
          
          const schemaStats: SchemaStats = {
            totalFields,
            requiredFields: requiredFields,
            optionalFields: totalFields - requiredFields,
            fieldTypes: fieldStats
          };
          
          setStats(schemaStats);
          return JSON.stringify(arraySchema, null, 2);
        } else {
          // Simple array
          const simpleSchema = {
            type: 'array',
            items: { type: typeof parsed[0] },
            minItems: parsed.length
          };
          
          const schemaStats: SchemaStats = {
            totalFields: 1,
            requiredFields: 1,
            optionalFields: 0,
            fieldTypes: { [typeof parsed[0]]: 1 }
          };
          
          setStats(schemaStats);
          return JSON.stringify(simpleSchema, null, 2);
        }
      } else if (typeof parsed === 'object' && parsed !== null) {
        schema.properties = analyzeValue(parsed).properties;
        schema.required = Object.keys(parsed).filter(key => parsed[key] !== undefined && parsed[key] !== null);
        
        const schemaStats: SchemaStats = {
          totalFields,
          requiredFields: schema.required.length,
          optionalFields: totalFields - schema.required.length,
          fieldTypes: fieldStats
        };
        
        setStats(schemaStats);
        return JSON.stringify(schema, null, 2);
      } else {
        // Simple value
        const simpleSchema = {
          type: typeof parsed,
          example: parsed
        };
        
        const schemaStats: SchemaStats = {
          totalFields: 1,
          requiredFields: 1,
          optionalFields: 0,
          fieldTypes: { [typeof parsed]: 1 }
        };
        
        setStats(schemaStats);
        return JSON.stringify(simpleSchema, null, 2);
      }
    } catch (error) {
      reportError(error as Error, 'JsonSchemaGenerator.generateSchema');
      return 'Invalid JSON';
    }
  }, [schemaVersion, includeDescriptions, includeExamples, includeConstraints, reportError]);

  // Process schema generation
  const processGeneration = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const schema = generateSchema(input);
    setOutput(schema);
    
    if (schema !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON Schema generated successfully",
        description: `Generated schema with ${stats?.totalFields || 0} fields.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Schema generation failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, generateSchema, recentInputs, setRecentInputs, stats?.totalFields, toast]);

  // Copy schema result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied schema",
        description: "JSON Schema has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonSchemaGenerator.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy schema.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download schema file
  const downloadSchema = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'application/schema+json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `json-schema-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Schema file downloaded",
        description: "Your JSON Schema file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonSchemaGenerator.downloadSchema');
      toast({
        title: "Download failed",
        description: "Unable to download schema file.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Upload JSON file
  const uploadJson = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setInput(content);
      setTimeout(() => processGeneration(), 100);
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [processGeneration]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setOutput('');
    setStats(null);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processGeneration(), 100);
  }, [processGeneration]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'schemaVersion':
        setSchemaVersion(value);
        break;
      case 'includeDescriptions':
        setIncludeDescriptions(value);
        break;
      case 'includeExamples':
        setIncludeExamples(value);
        break;
      case 'includeConstraints':
        setIncludeConstraints(value);
        break;
      case 'requiredFieldsOnly':
        setRequiredFieldsOnly(value);
        break;
      case 'showPreview':
        setShowPreview(value);
        break;
      case 'showStats':
        setShowStats(value);
        break;
    }
    
    // Re-generate if we have input
    if (input) {
      setTimeout(() => processGeneration(), 100);
    }
  }, [setSettings, input, processGeneration]);

  // Initialize settings
  React.useEffect(() => {
    setSchemaVersion(settings.schemaVersion || '2020-12');
    setIncludeDescriptions(settings.includeDescriptions !== false);
    setIncludeExamples(settings.includeExamples !== false);
    setIncludeConstraints(settings.includeConstraints !== false);
    setRequiredFieldsOnly(settings.requiredFieldsOnly || false);
    setShowPreview(settings.showPreview !== false);
    setShowStats(settings.showStats !== false);
  }, [settings]);

  // Auto-generate on input change (debounced)
  React.useEffect(() => {
    if (!input.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processGeneration();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, processGeneration]);

  const hasOutput = output && output !== 'Invalid JSON';
  const hasStats = stats && hasOutput;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON Schema Generator</h1>
          <p className="text-sm text-muted-foreground">
            Generate JSON Schema from sample data with customizable options
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Generator</Badge>
        </div>
      </div>

      {/* Statistics */}
      {hasStats && showStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Schema Statistics</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowStats(!showStats)}
                  className="gap-2 text-xs"
                >
                  {showStats ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {showStats ? 'Hide' : 'Show'} Stats
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.totalFields}</div>
                <div className="text-xs text-blue-600">Total Fields</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.requiredFields}</div>
                <div className="text-xs text-green-600">Required Fields</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats.optionalFields}</div>
                <div className="text-xs text-orange-600">Optional Fields</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-sm font-semibold text-purple-600 mb-2">Field Types</div>
                <div className="space-y-1 text-xs">
                  {Object.entries(stats.fieldTypes).map(([type, count]) => (
                    <div key={type} className="flex justify-between">
                      <span className="capitalize">{type}:</span>
                      <span className="font-mono">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Sample Data</span>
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
              placeholder="Paste your sample JSON data here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="min-h-[250px] font-mono text-sm"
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

        {/* Output Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Generated Schema</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyResult}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadSchema}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Schema
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px] w-full rounded-md border">
              <pre className="p-4 font-mono text-sm whitespace-pre">
                {output || 'No output yet. Please enter valid JSON in the input field.'}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Generation Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="schema-version">Schema Version</Label>
            <Input
              id="schema-version"
              value={schemaVersion}
              onChange={(e) => updateSettings('schemaVersion', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-descriptions"
              checked={includeDescriptions}
              onCheckedChange={(checked) => updateSettings('includeDescriptions', checked)}
            />
            <Label htmlFor="include-descriptions">Include Descriptions</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-examples"
              checked={includeExamples}
              onCheckedChange={(checked) => updateSettings('includeExamples', checked)}
            />
            <Label htmlFor="include-examples">Include Examples</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-constraints"
              checked={includeConstraints}
              onCheckedChange={(checked) => updateSettings('includeConstraints', checked)}
            />
            <Label htmlFor="include-constraints">Include Constraints</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="required-fields-only"
              checked={requiredFieldsOnly}
              onCheckedChange={(checked) => updateSettings('requiredFieldsOnly', checked)}
            />
            <Label htmlFor="required-fields-only">Required Fields Only</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-preview"
              checked={showPreview}
              onCheckedChange={(checked) => updateSettings('showPreview', checked)}
            />
            <Label htmlFor="show-preview">Show Preview</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="show-stats"
              checked={showStats}
              onCheckedChange={(checked) => updateSettings('showStats', checked)}
            />
            <Label htmlFor="show-stats">Show Statistics</Label>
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
                  active: true,
                  createdAt: "2023-01-01T00:00:00Z"
                }, null, 2);
                setInput(userJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Target className="h-4 w-4" />
              Load User Schema
            </Button>
            
            <Button
              onClick={() => {
                const productJson = JSON.stringify([
                  {
                    id: 1,
                    name: "Laptop",
                    price: 999.99,
                    category: "Electronics",
                    inStock: true,
                    tags: ["computer", "gaming", "work"]
                  },
                  {
                    id: 2,
                    name: "Phone",
                    price: 699.99,
                    category: "Electronics",
                    inStock: false,
                    tags: ["mobile", "communication"]
                  }
                ], null, 2);
                setInput(productJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Table className="h-4 w-4" />
              Load Product Schema
            </Button>

            <Button
              onClick={() => {
                const configJson = JSON.stringify({
                  app: {
                    name: "MyApp",
                    version: "1.0.0",
                    debug: true,
                    database: {
                      host: "localhost",
                      port: 5432,
                      ssl: true
                    }
                  },
                  features: {
                    darkMode: true,
                    notifications: {
                      email: true,
                      push: false,
                      sms: null
                    }
                  }
                }, null, 2);
                setInput(configJson);
              }}
              variant="outline"
              className="w-full"
            >
              <Columns className="h-4 w-4" />
              Load Config Schema
            </Button>

            <Button
              onClick={() => {
                const simpleJson = JSON.stringify({
                  name: "John Doe",
                  age: 30,
                  email: "john@example.com",
                  active: true
                }, null, 2);
                setInput(simpleJson);
              }}
              variant="outline"
              className="w-full"
            >
              <FileJson className="h-4 w-4" />
              Load Simple Schema
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonSchemaGenerator;