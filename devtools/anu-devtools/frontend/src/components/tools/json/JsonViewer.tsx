import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, ChevronRight, ChevronDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JsonViewer: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [tree, setTree] = useState<React.ReactNode>(null);

  const renderValue = (value: any, key: string, path: string, expanded: boolean = false): React.ReactNode => {
    if (value === null) return <span className="text-gray-500">null</span>;
    if (typeof value === 'boolean') return <span className="text-blue-600">{value.toString()}</span>;
    if (typeof value === 'number') return <span className="text-green-600">{value}</span>;
    if (typeof value === 'string') return <span className="text-red-600">"{value}"</span>;
    return null;
  };

  const renderTree = (obj: any, path: string = '', depth: number = 0, expanded: boolean = true): React.ReactNode => {
    if (obj === null || typeof obj !== 'object') return renderValue(obj, '', path);
    
    const entries = Array.isArray(obj) ? obj.map((v, i) => [i.toString(), v]) : Object.entries(obj);
    
    return (
      <div className="font-mono text-sm">
        {entries.map(([key, value], index) => {
          const currentPath = path ? `${path}.${key}` : key;
          const isExpandable = value !== null && typeof value === 'object';
          
          if (isExpandable) {
            return (
              <div key={currentPath} style={{ paddingLeft: `${depth * 16}px` }}>
                <TreeNode label={Array.isArray(obj) ? `[${key}]` : `"${key}"`} value={value} path={currentPath} depth={depth} />
              </div>
            );
          }
          
          return (
            <div key={currentPath} style={{ paddingLeft: `${depth * 16}px` }} className="py-0.5">
              <span className="text-purple-600">{Array.isArray(obj) ? `[${key}]` : `"${key}"`}</span>
              <span className="text-gray-600">: </span>
              {renderValue(value, key, currentPath)}
            </div>
          );
        })}
      </div>
    );
  };

  const TreeNode = ({ label, value, path, depth }: { label: string; value: any; path: string; depth: number }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const isArray = Array.isArray(value);
    const openBracket = isArray ? '[' : '{';
    const closeBracket = isArray ? ']' : '}';
    const count = isArray ? value.length : Object.keys(value).length;

    return (
      <div>
        <div className="flex items-center gap-1 py-0.5 cursor-pointer hover:bg-muted rounded px-1" onClick={() => setIsExpanded(!isExpanded)}>
          <span className="text-gray-400">{isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</span>
          <span className="text-purple-600">{label}</span>
          <span className="text-gray-600">: </span>
          {isExpanded ? (
            <span className="text-gray-500 text-xs">{openBracket} {count} items {closeBracket}</span>
          ) : (
            <span className="text-gray-500">{openBracket}...{closeBracket}</span>
          )}
        </div>
        {isExpanded && (
          <div style={{ borderLeft: '1px solid #e5e7eb', marginLeft: '8px' }}>
            {renderTree(value, path, depth + 1, isExpanded)}
            <div style={{ paddingLeft: `${depth * 16}px` }} className="text-gray-500">{closeBracket}</div>
          </div>
        )}
      </div>
    );
  };

  const viewTree = useCallback(() => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      setTree(renderTree(parsed));
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
      reportError(e as Error, 'JsonViewer.view');
    }
  }, [input, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JSON Viewer</h1><p className="text-sm text-muted-foreground">Interactive tree view of JSON structure</p></div>
        <div className="flex gap-2"><Badge variant="outline">JSON Tools</Badge><Badge variant="secondary">Viewer</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={viewTree} disabled={!input}>View Tree</Button>
        <Button onClick={() => { setInput(''); setTree(null); }} variant="outline" className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste JSON..." className="h-[500px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle>Tree View</CardTitle></CardHeader><CardContent className="overflow-auto h-[500px]">{tree || <div className="text-center py-12 text-muted-foreground">Enter JSON to view tree</div>}</CardContent></Card>
      </div>
    </div>
  );
};

export default JsonViewer;