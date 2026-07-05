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
  DatabaseZap,
  Table,
  Columns,
  List,
  Settings,
  Target,
  Zap,
  Database as DatabaseIcon,
  Filter,
  Search,
  Plus,
  Minus,
  Edit3
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonToSqlQueryBuilderProps {
  className?: string;
}

interface QueryField {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date';
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'like' | 'in' | 'is_null';
  value: string;
  condition: 'AND' | 'OR';
}

interface QueryConfig {
  tableName: string;
  selectFields: string[];
  whereConditions: QueryField[];
  orderBy: string;
  orderDirection: 'ASC' | 'DESC';
  limit: number;
  offset: number;
}

interface ConversionStats {
  inputRecords: number;
  outputQueries: number;
  estimatedSize: number;
}

const JsonToSqlQueryBuilder: React.FC<JsonToSqlQueryBuilderProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [queryConfig, setQueryConfig] = useState<QueryConfig>({
    tableName: 'data_table',
    selectFields: ['*'],
    whereConditions: [],
    orderBy: '',
    orderDirection: 'ASC',
    limit: 100,
    offset: 0
  });
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-to-sql-query-recent', []);
  const [settings, setSettings] = useLocalStorage('json-to-sql-query-settings', {
    tableName: 'data_table',
    selectFields: ['*'],
    orderBy: '',
    orderDirection: 'ASC',
    limit: 100,
    offset: 0,
    showAdvanced: false,
    showPreview: true,
    showStats: true
  });

  // Add new condition
  const addCondition = useCallback(() => {
    const newCondition: QueryField = {
      id: Date.now().toString(),
      name: '',
      type: 'string',
      operator: 'eq',
      value: '',
      condition: 'AND'
    };
    
    setQueryConfig(prev => ({
      ...prev,
      whereConditions: [...prev.whereConditions, newCondition]
    }));
  }, []);

  // Remove condition
  const removeCondition = useCallback((id: string) => {
    setQueryConfig(prev => ({
      ...prev,
      whereConditions: prev.whereConditions.filter(cond => cond.id !== id)
    }));
  }, []);

  // Update condition
  const updateCondition = useCallback((id: string, field: keyof QueryField, value: any) => {
    setQueryConfig(prev => ({
      ...prev,
      whereConditions: prev.whereConditions.map(cond => 
        cond.id === id ? { ...cond, [field]: value } : cond
      )
    }));
  }, []);

  // Generate SQL query from JSON
  const generateSqlQuery = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let sql = '';
      
      // Handle arrays
      const data = Array.isArray(parsed) ? parsed : [parsed];
      
      if (data.length === 0) {
        return '-- No data available for query generation';
      }
      
      // Get all unique columns
      const allColumns = new Set<string>();
      data.forEach(item => {
        if (typeof item === 'object' && item !== null) {
          Object.keys(item).forEach(key => allColumns.add(key));
        }
      });
      
      const columns = Array.from(allColumns);
      
      // Build SELECT clause
      const selectFields = queryConfig.selectFields.includes('*') 
        ? columns 
        : queryConfig.selectFields;
      
      sql += `SELECT ${selectFields.join(', ')}\n`;
      sql += `FROM ${queryConfig.tableName}\n`;
      
      // Build WHERE clause
      if (queryConfig.whereConditions.length > 0) {
        sql += 'WHERE ';
        queryConfig.whereConditions.forEach((condition, index) => {
          if (index > 0) {
            sql += ` ${condition.condition} `;
          }
          
          let value = condition.value;
          if (condition.type === 'string') {
            value = `'${value.replace(/'/g, "''")}'`;
          } else if (condition.type === 'date') {
            value = `'${value}'`;
          } else if (condition.type === 'boolean') {
            value = condition.value === 'true' ? '1' : '0';
          }
          
          let operator = '';
          switch (condition.operator) {
            case 'eq': operator = '='; break;
            case 'ne': operator = '!='; break;
            case 'gt': operator = '>'; break;
            case 'lt': operator = '<'; break;
            case 'gte': operator = '>='; break;
            case 'lte': operator = '<='; break;
            case 'like': operator = 'LIKE'; break;
            case 'in': operator = 'IN'; break;
            case 'is_null': operator = 'IS NULL'; break;
          }
          
          if (condition.operator === 'is_null') {
            sql += `${condition.name} ${operator}`;
          } else {
            sql += `${condition.name} ${operator} ${value}`;
          }
        });
        sql += '\n';
      }
      
      // Build ORDER BY clause
      if (queryConfig.orderBy) {
        sql += `ORDER BY ${queryConfig.orderBy} ${queryConfig.orderDirection}\n`;
      }
      
      // Build LIMIT clause
      if (queryConfig.limit > 0) {
        sql += `LIMIT ${queryConfig.limit}`;
        if (queryConfig.offset > 0) {
          sql += ` OFFSET ${queryConfig.offset}`;
        }
        sql += '\n';
      }
      
      // Calculate stats
      const conversionStats: ConversionStats = {
        inputRecords: data.length,
        outputQueries: 1,
        estimatedSize: sql.length
      };
      
      setStats(conversionStats);
      
      return sql;
    } catch (error) {
      reportError(error as Error, 'JsonToSqlQueryBuilder.generateSqlQuery');
      return 'Invalid JSON';
    }
  }, [queryConfig, reportError]);

  // Generate INSERT statements
  const generateInsertStatements = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let sql = '';
      
      // Handle arrays
      const data = Array.isArray(parsed) ? parsed : [parsed];
      
      if (data.length === 0) {
        return '-- No data available for INSERT generation';
      }
      
      // Get all unique columns
      const allColumns = new Set<string>();
      data.forEach(item => {
        if (typeof item === 'object' && item !== null) {
          Object.keys(item).forEach(key => allColumns.add(key));
        }
      });
      
      const columns = Array.from(allColumns);
      
      // Generate INSERT statements
      sql += `-- INSERT statements for ${queryConfig.tableName}\n`;
      data.forEach((item, index) => {
        if (typeof item === 'object' && item !== null) {
          const values = columns.map(column => {
            const value = item[column];
            if (value === null || value === undefined) {
              return 'NULL';
            } else if (typeof value === 'string') {
              return `'${value.replace(/'/g, "''")}'`;
            } else if (typeof value === 'number') {
              return String(value);
            } else if (typeof value === 'boolean') {
              return value ? '1' : '0';
            } else {
              return `'${JSON.stringify(value)}'`;
            }
          });
          
          sql += `INSERT INTO ${queryConfig.tableName} (${columns.join(', ')})\n`;
          sql += `VALUES (${values.join(', ')});\n`;
        }
      });
      
      // Calculate stats
      const conversionStats: ConversionStats = {
        inputRecords: data.length,
        outputQueries: data.length,
        estimatedSize: sql.length
      };
      
      setStats(conversionStats);
      
      return sql;
    } catch (error) {
      reportError(error as Error, 'JsonToSqlQueryBuilder.generateInsertStatements');
      return 'Invalid JSON';
    }
  }, [queryConfig.tableName, reportError]);

  // Generate UPDATE statements
  const generateUpdateStatements = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let sql = '';
      
      // Handle arrays
      const data = Array.isArray(parsed) ? parsed : [parsed];
      
      if (data.length === 0) {
        return '-- No data available for UPDATE generation';
      }
      
      // Get all unique columns
      const allColumns = new Set<string>();
      data.forEach(item => {
        if (typeof item === 'object' && item !== null) {
          Object.keys(item).forEach(key => allColumns.add(key));
        }
      });
      
      const columns = Array.from(allColumns);
      
      // Generate UPDATE statements
      sql += `-- UPDATE statements for ${queryConfig.tableName}\n`;
      data.forEach((item, index) => {
        if (typeof item === 'object' && item !== null) {
          const updates = columns.map(column => {
            const value = item[column];
            if (value === null || value === undefined) {
              return `${column} = NULL`;
            } else if (typeof value === 'string') {
              return `${column} = '${value.replace(/'/g, "''")}'`;
            } else if (typeof value === 'number') {
              return `${column} = ${value}`;
            } else if (typeof value === 'boolean') {
              return `${column} = ${value ? '1' : '0'}`;
            } else {
              return `${column} = '${JSON.stringify(value)}'`;
            }
          });
          
          sql += `UPDATE ${queryConfig.tableName}\n`;
          sql += `SET ${updates.join(', ')}\n`;
          sql += `WHERE id = ${index + 1};\n\n`;
        }
      });
      
      // Calculate stats
      const conversionStats: ConversionStats = {
        inputRecords: data.length,
        outputQueries: data.length,
        estimatedSize: sql.length
      };
      
      setStats(conversionStats);
      
      return sql;
    } catch (error) {
      reportError(error as Error, 'JsonToSqlQueryBuilder.generateUpdateStatements');
      return 'Invalid JSON';
    }
  }, [queryConfig.tableName, reportError]);

  // Process query generation
  const processGeneration = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const sql = generateSqlQuery(input);
    setOutput(sql);
    
    if (sql !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "SQL query generated successfully",
        description: `Generated query for table ${queryConfig.tableName}.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Generation failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, generateSqlQuery, recentInputs, setRecentInputs, queryConfig.tableName, toast]);

  // Copy SQL result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied SQL",
        description: "SQL query has been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToSqlQueryBuilder.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy SQL query.",
        variant: "destructive",
      });
    }
  }, [output, toast, reportError]);

  // Download SQL file
  const downloadSql = useCallback(() => {
    if (!output) return;
    try {
      const blob = new Blob([output], { type: 'text/sql;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sql-queries-${Date.now()}.sql`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "SQL file downloaded",
        description: "Your SQL file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToSqlQueryBuilder.downloadSql');
      toast({
        title: "Download failed",
        description: "Unable to download SQL file.",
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
    setQueryConfig({
      tableName: 'data_table',
      selectFields: ['*'],
      whereConditions: [],
      orderBy: '',
      orderDirection: 'ASC',
      limit: 100,
      offset: 0
    });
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
      case 'tableName':
        setQueryConfig(prev => ({ ...prev, tableName: value }));
        break;
      case 'selectFields':
        setQueryConfig(prev => ({ ...prev, selectFields: value }));
        break;
      case 'orderBy':
        setQueryConfig(prev => ({ ...prev, orderBy: value }));
        break;
      case 'orderDirection':
        setQueryConfig(prev => ({ ...prev, orderDirection: value }));
        break;
      case 'limit':
        setQueryConfig(prev => ({ ...prev, limit: parseInt(value) }));
        break;
      case 'offset':
        setQueryConfig(prev => ({ ...prev, offset: parseInt(value) }));
        break;
      case 'showAdvanced':
        setShowAdvanced(value);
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
    setQueryConfig(prev => ({
      ...prev,
      tableName: settings.tableName || 'data_table',
      selectFields: settings.selectFields || ['*'],
      orderBy: settings.orderBy || '',
      orderDirection: settings.orderDirection || 'ASC',
      limit: settings.limit || 100,
      offset: settings.offset || 0
    }));
    setShowAdvanced(settings.showAdvanced || false);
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
          <h1 className="text-2xl font-bold">JSON to SQL Query Builder</h1>
          <p className="text-sm text-muted-foreground">
            Generate SQL queries from JSON data with customizable conditions
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Query Builder</Badge>
        </div>
      </div>

      {/* Statistics */}
      {hasStats && showStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Query Statistics</span>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.inputRecords}</div>
                <div className="text-xs text-blue-600">Input Records</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.outputQueries}</div>
                <div className="text-xs text-green-600">SQL Queries</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{(stats.estimatedSize / 1024).toFixed(2)} KB</div>
                <div className="text-xs text-purple-600">Estimated Size</div>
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
                <Label htmlFor="upload-json-query" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-query"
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

        {/* Output Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Generated SQL</span>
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
                  onClick={downloadSql}
                  disabled={!hasOutput}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download SQL
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px] w-full rounded-md border">
              <pre className="p-4 font-mono text-sm whitespace-pre">
                {output || 'No output yet. Please enter valid JSON in the input field.'}
              </pre>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Query Builder */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Query Builder</span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="gap-2 text-xs"
              >
                {showAdvanced ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {showAdvanced ? 'Hide' : 'Show'} Advanced
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="table-name">Table Name</Label>
              <Input
                id="table-name"
                value={queryConfig.tableName}
                onChange={(e) => updateSettings('tableName', e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="select-fields">Select Fields</Label>
              <Input
                id="select-fields"
                value={queryConfig.selectFields.join(', ')}
                onChange={(e) => updateSettings('selectFields', e.target.value.split(',').map(s => s.trim()))}
                className="text-xs"
                placeholder="field1, field2, field3"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="order-by">Order By</Label>
              <Input
                id="order-by"
                value={queryConfig.orderBy}
                onChange={(e) => updateSettings('orderBy', e.target.value)}
                className="text-xs"
                placeholder="field_name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="order-direction">Order Direction</Label>
              <Input
                id="order-direction"
                value={queryConfig.orderDirection}
                onChange={(e) => updateSettings('orderDirection', e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="limit">Limit</Label>
              <Input
                id="limit"
                type="number"
                value={queryConfig.limit}
                onChange={(e) => updateSettings('limit', e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="offset">Offset</Label>
              <Input
                id="offset"
                type="number"
                value={queryConfig.offset}
                onChange={(e) => updateSettings('offset', e.target.value)}
                className="text-xs"
              />
            </div>
          </div>

          {/* Where Conditions */}
          {showAdvanced && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Where Conditions</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addCondition}
                  className="gap-2 text-xs"
                >
                  <Plus className="h-3 w-3" />
                  Add Condition
                </Button>
              </div>
              
              {queryConfig.whereConditions.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  No conditions added. Click "Add Condition" to start building your WHERE clause.
                </div>
              ) : (
                <div className="space-y-3">
                  {queryConfig.whereConditions.map((condition, index) => (
                    <div key={condition.id} className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-lg">
                      {index > 0 && (
                        <div className="flex items-center">
                          <Input
                            type="select"
                            value={condition.condition}
                            onChange={(e) => updateCondition(condition.id, 'condition', e.target.value)}
                            className="text-xs w-16"
                          >
                            <option value="AND">AND</option>
                            <option value="OR">OR</option>
                          </Input>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2">
                        <Input
                          placeholder="Field name"
                          value={condition.name}
                          onChange={(e) => updateCondition(condition.id, 'name', e.target.value)}
                          className="text-xs w-24"
                        />
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Input
                          type="select"
                          value={condition.operator}
                          onChange={(e) => updateCondition(condition.id, 'operator', e.target.value)}
                          className="text-xs w-20"
                        >
                          <option value="eq">=</option>
                          <option value="ne">!=</option>
                          <option value="gt">></option>
                          <option value="lt"><</option>
                          <option value="gte">>=</option>
                          <option value="lte"><=</option>
                          <option value="like">LIKE</option>
                          <option value="in">IN</option>
                          <option value="is_null">IS NULL</option>
                        </Input>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Input
                          placeholder="Value"
                          value={condition.value}
                          onChange={(e) => updateCondition(condition.id, 'value', e.target.value)}
                          className="text-xs w-32"
                          disabled={condition.operator === 'is_null'}
                        />
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Input
                          type="select"
                          value={condition.type}
                          onChange={(e) => updateCondition(condition.id, 'type', e.target.value)}
                          className="text-xs w-20"
                        >
                          <option value="string">String</option>
                          <option value="number">Number</option>
                          <option value="boolean">Boolean</option>
                          <option value="date">Date</option>
                        </Input>
                      </div>
                      
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeCondition(condition.id)}
                        className="gap-2 text-xs"
                      >
                        <Minus className="h-3 w-3" />
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Query Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="show-advanced"
              checked={showAdvanced}
              onCheckedChange={(checked) => updateSettings('showAdvanced', checked)}
            />
            <Label htmlFor="show-advanced">Show Advanced Options</Label>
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
                const usersJson = JSON.stringify([
                  { id: 1, name: "John Doe", email: "john@example.com", age: 30, active: true },
                  { id: 2, name: "Jane Smith", email: "jane@example.com", age: 25, active: false },
                  { id: 3, name: "Bob Johnson", email: "bob@example.com", age: 35, active: true }
                ], null, 2);
                setInput(usersJson);
                setQueryConfig(prev => ({
                  ...prev,
                  tableName: 'users',
                  selectFields: ['id', 'name', 'email'],
                  whereConditions: [{
                    id: '1',
                    name: 'active',
                    type: 'boolean',
                    operator: 'eq',
                    value: 'true',
                    condition: 'AND'
                  }],
                  orderBy: 'name',
                  orderDirection: 'ASC'
                }));
              }}
              variant="outline"
              className="w-full"
            >
              <DatabaseIcon className="h-4 w-4" />
              Load User Query
            </Button>
            
            <Button
              onClick={() => {
                const productsJson = JSON.stringify([
                  { 
                    id: 1, 
                    name: "Laptop", 
                    price: 999.99, 
                    category: "Electronics",
                    in_stock: true
                  },
                  { 
                    id: 2, 
                    name: "Phone", 
                    price: 699.99, 
                    category: "Electronics",
                    in_stock: false
                  }
                ], null, 2);
                setInput(productsJson);
                setQueryConfig(prev => ({
                  ...prev,
                  tableName: 'products',
                  selectFields: ['*'],
                  whereConditions: [
                    {
                      id: '1',
                      name: 'price',
                      type: 'number',
                      operator: 'gt',
                      value: '500',
                      condition: 'AND'
                    },
                    {
                      id: '2',
                      name: 'in_stock',
                      type: 'boolean',
                      operator: 'eq',
                      value: 'true',
                      condition: 'AND'
                    }
                  ],
                  orderBy: 'price',
                  orderDirection: 'DESC'
                }));
              }}
              variant="outline"
              className="w-full"
            >
              <Table className="h-4 w-4" />
              Load Product Query
            </Button>

            <Button
              onClick={() => {
                const ordersJson = JSON.stringify([
                  {
                    order_id: 101,
                    customer_name: "John Doe",
                    total: 99.99,
                    status: "completed",
                    created_at: "2023-01-01"
                  },
                  {
                    order_id: 102,
                    customer_name: "Jane Smith",
                    total: 149.99,
                    status: "pending",
                    created_at: "2023-01-02"
                  }
                ], null, 2);
                setInput(ordersJson);
                setQueryConfig(prev => ({
                  ...prev,
                  tableName: 'orders',
                  selectFields: ['order_id', 'customer_name', 'total', 'status'],
                  whereConditions: [{
                    id: '1',
                    name: 'status',
                    type: 'string',
                    operator: 'eq',
                    value: 'completed',
                    condition: 'AND'
                  }],
                  orderBy: 'total',
                  orderDirection: 'DESC'
                }));
              }}
              variant="outline"
              className="w-full"
            >
              <Columns className="h-4 w-4" />
              Load Order Query
            </Button>

            <Button
              onClick={() => {
                const simpleJson = JSON.stringify([
                  { name: "John Doe", age: 30, email: "john@example.com" },
                  { name: "Jane Smith", age: 25, email: "jane@example.com" }
                ], null, 2);
                setInput(simpleJson);
                setQueryConfig(prev => ({
                  ...prev,
                  tableName: 'simple_data',
                  selectFields: ['*'],
                  whereConditions: [],
                  orderBy: 'name',
                  orderDirection: 'ASC'
                }));
              }}
              variant="outline"
              className="w-full"
            >
              <FileJson className="h-4 w-4" />
              Load Simple Query
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonToSqlQueryBuilder;