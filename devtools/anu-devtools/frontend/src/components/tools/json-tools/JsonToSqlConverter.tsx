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
  DatabaseIcon,
  Table,
  Columns,
  List,
  Settings,
  Target,
  Zap,
  DatabaseZap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface JsonToSqlConverterProps {
  className?: string;
}

interface ConversionStats {
  inputRecords: number;
  outputStatements: number;
  estimatedSize: number;
  tableName: string;
}

const JsonToSqlConverter: React.FC<JsonToSqlConverterProps> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  
  // State management
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [tableName, setTableName] = useState<string>('data_table');
  const [sqlType, setSqlType] = useState<string>('INSERT');
  const [includeCreateTable, setIncludeCreateTable] = useState<boolean>(true);
  const [includeDropTable, setIncludeDropTable] = useState<boolean>(false);
  const [useTransactions, setUseTransactions] = useState<boolean>(true);
  const [quoteIdentifiers, setQuoteIdentifiers] = useState<boolean>(true);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [showStats, setShowStats] = useState<boolean>(true);
  
  // Local storage for settings
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('json-to-sql-recent', []);
  const [settings, setSettings] = useLocalStorage('json-to-sql-settings', {
    tableName: 'data_table',
    sqlType: 'INSERT',
    includeCreateTable: true,
    includeDropTable: false,
    useTransactions: true,
    quoteIdentifiers: true,
    showPreview: true,
    showStats: true
  });

  // Convert JSON to SQL
  const convertJsonToSql = useCallback((jsonString: string): string => {
    if (!jsonString.trim()) return '';
    
    try {
      const parsed = JSON.parse(jsonString);
      let sql = '';
      
      // Handle arrays
      const data = Array.isArray(parsed) ? parsed : [parsed];
      
      if (data.length === 0) {
        return '-- No data to convert';
      }
      
      // Get all unique columns
      const allColumns = new Set<string>();
      data.forEach(item => {
        if (typeof item === 'object' && item !== null) {
          Object.keys(item).forEach(key => allColumns.add(key));
        }
      });
      
      const columns = Array.from(allColumns);
      const quotedTableName = quoteIdentifiers ? `\`${tableName}\`` : tableName;
      
      // Generate CREATE TABLE statement
      if (includeCreateTable) {
        sql += `-- Create table structure\n`;
        sql += `CREATE TABLE ${quotedTableName} (\n`;
        
        const columnDefinitions = columns.map(column => {
          const quotedColumn = quoteIdentifiers ? `\`${column}\`` : column;
          return `  ${quotedColumn} TEXT`;
        });
        
        sql += columnDefinitions.join(',\n');
        sql += `\n);\n\n`;
      }
      
      // Generate DROP TABLE statement
      if (includeDropTable) {
        sql += `-- Drop table if exists\n`;
        sql += `DROP TABLE IF EXISTS ${quotedTableName};\n\n`;
      }
      
      // Generate INSERT statements
      if (sqlType === 'INSERT') {
        if (useTransactions) {
          sql += `-- Begin transaction\n`;
          sql += `BEGIN TRANSACTION;\n\n`;
        }
        
        sql += `-- Insert data\n`;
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
            
            sql += `INSERT INTO ${quotedTableName} (${columns.map(col => quoteIdentifiers ? `\`${col}\`` : col).join(', ')})\n`;
            sql += `VALUES (${values.join(', ')});\n`;
          }
        });
        
        if (useTransactions) {
          sql += `\n-- Commit transaction\n`;
          sql += `COMMIT;\n`;
        }
      }
      
      // Calculate stats
      const conversionStats: ConversionStats = {
        inputRecords: data.length,
        outputStatements: data.length + (includeCreateTable ? 1 : 0) + (includeDropTable ? 1 : 0) + (useTransactions ? 2 : 0),
        estimatedSize: sql.length,
        tableName
      };
      
      setStats(conversionStats);
      
      return sql;
    } catch (error) {
      reportError(error as Error, 'JsonToSqlConverter.convertJsonToSql');
      return 'Invalid JSON';
    }
  }, [tableName, sqlType, includeCreateTable, includeDropTable, useTransactions, quoteIdentifiers, reportError]);

  // Process conversion
  const processConversion = useCallback(() => {
    if (!input.trim()) {
      setOutput('');
      setStats(null);
      return;
    }

    const sql = convertJsonToSql(input);
    setOutput(sql);
    
    if (sql !== 'Invalid JSON') {
      // Add to recent inputs
      if (!recentInputs.includes(input)) {
        const newRecentInputs = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecentInputs);
      }
      
      toast({
        title: "JSON to SQL conversion successful",
        description: `Generated ${stats?.outputStatements || 0} SQL statements for table ${stats?.tableName || tableName}.`,
      });
    } else {
      setStats(null);
      toast({
        title: "Conversion failed",
        description: "Please check your JSON syntax.",
        variant: "destructive",
      });
    }
  }, [input, convertJsonToSql, recentInputs, setRecentInputs, stats?.outputStatements, stats?.tableName, tableName, toast]);

  // Copy SQL result
  const copyResult = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      toast({
        title: "Copied SQL",
        description: "SQL statements have been copied to your clipboard.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToSqlConverter.copyResult');
      toast({
        title: "Copy failed",
        description: "Unable to copy SQL statements.",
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
      link.download = `sql-statements-${Date.now()}.sql`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "SQL file downloaded",
        description: "Your SQL file is ready.",
      });
    } catch (error) {
      reportError(error as Error, 'JsonToSqlConverter.downloadSql');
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
      setTimeout(() => processConversion(), 100);
    };
    reader.readAsText(file);
    
    event.target.value = '';
  }, [processConversion]);

  // Clear all
  const clearAll = useCallback(() => {
    setInput('');
    setOutput('');
    setStats(null);
  }, []);

  // Load recent input
  const loadRecentInput = useCallback((recentInput: string) => {
    setInput(recentInput);
    setTimeout(() => processConversion(), 100);
  }, [processConversion]);

  // Update settings
  const updateSettings = useCallback((key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    switch (key) {
      case 'tableName':
        setTableName(value);
        break;
      case 'sqlType':
        setSqlType(value);
        break;
      case 'includeCreateTable':
        setIncludeCreateTable(value);
        break;
      case 'includeDropTable':
        setIncludeDropTable(value);
        break;
      case 'useTransactions':
        setUseTransactions(value);
        break;
      case 'quoteIdentifiers':
        setQuoteIdentifiers(value);
        break;
      case 'showPreview':
        setShowPreview(value);
        break;
      case 'showStats':
        setShowStats(value);
        break;
    }
    
    // Re-convert if we have input
    if (input) {
      setTimeout(() => processConversion(), 100);
    }
  }, [setSettings, input, processConversion]);

  // Initialize settings
  React.useEffect(() => {
    setTableName(settings.tableName || 'data_table');
    setSqlType(settings.sqlType || 'INSERT');
    setIncludeCreateTable(settings.includeCreateTable !== false);
    setIncludeDropTable(settings.includeDropTable || false);
    setUseTransactions(settings.useTransactions !== false);
    setQuoteIdentifiers(settings.quoteIdentifiers !== false);
    setShowPreview(settings.showPreview !== false);
    setShowStats(settings.showStats !== false);
  }, [settings]);

  // Auto-convert on input change (debounced)
  React.useEffect(() => {
    if (!input.trim()) return;
    
    const timeoutId = setTimeout(() => {
      processConversion();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [input, processConversion]);

  const hasOutput = output && output !== 'Invalid JSON';
  const hasStats = stats && hasOutput;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">JSON to SQL Converter</h1>
          <p className="text-sm text-muted-foreground">
            Convert JSON data to SQL statements with customizable options
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">JSON Tools</Badge>
          <Badge variant="secondary">Converter</Badge>
        </div>
      </div>

      {/* Statistics */}
      {hasStats && showStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Conversion Statistics</span>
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
                <div className="text-2xl font-bold text-blue-600">{stats.inputRecords}</div>
                <div className="text-xs text-blue-600">Input Records</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.outputStatements}</div>
                <div className="text-xs text-green-600">SQL Statements</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats.tableName}</div>
                <div className="text-xs text-orange-600">Table Name</div>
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
                <Label htmlFor="upload-json-sql" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload JSON
                  </Button>
                  <Input
                    id="upload-json-sql"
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
              <span>SQL Output</span>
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
          <CardTitle>Conversion Options</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="table-name">Table Name</Label>
            <Input
              id="table-name"
              value={tableName}
              onChange={(e) => updateSettings('tableName', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sql-type">SQL Type</Label>
            <Input
              id="sql-type"
              value={sqlType}
              onChange={(e) => updateSettings('sqlType', e.target.value)}
              className="text-xs"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-create-table"
              checked={includeCreateTable}
              onCheckedChange={(checked) => updateSettings('includeCreateTable', checked)}
            />
            <Label htmlFor="include-create-table">Include CREATE TABLE</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include-drop-table"
              checked={includeDropTable}
              onCheckedChange={(checked) => updateSettings('includeDropTable', checked)}
            />
            <Label htmlFor="include-drop-table">Include DROP TABLE</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="use-transactions"
              checked={useTransactions}
              onCheckedChange={(checked) => updateSettings('useTransactions', checked)}
            />
            <Label htmlFor="use-transactions">Use Transactions</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="quote-identifiers"
              checked={quoteIdentifiers}
              onCheckedChange={(checked) => updateSettings('quoteIdentifiers', checked)}
            />
            <Label htmlFor="quote-identifiers">Quote Identifiers</Label>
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
                setTableName('users');
              }}
              variant="outline"
              className="w-full"
            >
              <DatabaseIcon className="h-4 w-4" />
              Load User Data
            </Button>
            
            <Button
              onClick={() => {
                const productsJson = JSON.stringify([
                  { 
                    id: 1, 
                    name: "Laptop", 
                    price: 999.99, 
                    category: "Electronics",
                    in_stock: true,
                    created_at: "2023-01-01"
                  },
                  { 
                    id: 2, 
                    name: "Phone", 
                    price: 699.99, 
                    category: "Electronics",
                    in_stock: false,
                    created_at: "2023-01-02"
                  }
                ], null, 2);
                setInput(productsJson);
                setTableName('products');
              }}
              variant="outline"
              className="w-full"
            >
              <Table className="h-4 w-4" />
              Load Product Data
            </Button>

            <Button
              onClick={() => {
                const ordersJson = JSON.stringify([
                  {
                    order_id: 101,
                    customer_name: "John Doe",
                    total: 99.99,
                    status: "completed",
                    order_date: "2023-01-01"
                  },
                  {
                    order_id: 102,
                    customer_name: "Jane Smith",
                    total: 149.99,
                    status: "pending",
                    order_date: "2023-01-02"
                  }
                ], null, 2);
                setInput(ordersJson);
                setTableName('orders');
              }}
              variant="outline"
              className="w-full"
            >
              <Columns className="h-4 w-4" />
              Load Order Data
            </Button>

            <Button
              onClick={() => {
                const simpleJson = JSON.stringify([
                  { name: "John Doe", age: 30, email: "john@example.com" },
                  { name: "Jane Smith", age: 25, email: "jane@example.com" }
                ], null, 2);
                setInput(simpleJson);
                setTableName('simple_data');
              }}
              variant="outline"
              className="w-full"
            >
              <FileJson className="h-4 w-4" />
              Load Simple JSON
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JsonToSqlConverter;