import React, { useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/useToast';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClipboard } from '@/hooks/useClipboard';
import { Download, Upload, Copy, Clipboard, FileText, Code, Eye, Save, Plus, Trash2 } from 'lucide-react';

interface XmlEditorProps {
  tool: {
    id: string;
    name: string;
    description: string;
  };
}

interface XmlEditorState {
  content: string;
  isProcessing: boolean;
  error: string | null;
  stats: {
    elements: number;
    attributes: number;
    lines: number;
    characters: number;
  };
  history: string[];
  historyIndex: number;
}

const XML_EDITOR_DEFAULTS: XmlEditorState = {
  content: '',
  isProcessing: false,
  error: null,
  stats: {
    elements: 0,
    attributes: 0,
    lines: 0,
    characters: 0
  },
  history: [''],
  historyIndex: 0
};

const XML_EDITOR_EXAMPLES = [
  {
    name: 'Basic XML Structure',
    content: `<root>
  <element>value</element>
  <another>text</another>
</root>`
  },
  {
    name: 'XML with Attributes',
    content: `<catalog>
  <book id="bk101" category="cooking">
    <title>Everyday Italian</title>
    <author>Giada De Laurentiis</author>
    <price>30.00</price>
  </book>
</catalog>`
  }
];

export default function XmlEditor({ tool }: XmlEditorProps) {
  const [state, setState] = useState<XmlEditorState>(XML_EDITOR_DEFAULTS);
  const [isMonacoLoaded, setIsMonacoLoaded] = useState(false);
  const editorRef = useRef<any>(null);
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

  const calculateStats = useCallback((content: string): XmlEditorState['stats'] => {
    const lines = content.split('\n').length;
    const characters = content.length;
    
    try {
      const doc = parseXml(content);
      const elements = doc.getElementsByTagName('*').length;
      const attributes = Array.from(doc.querySelectorAll('*')).reduce((acc, el) => acc + el.attributes.length, 0);
      
      return {
        elements,
        attributes,
        lines,
        characters
      };
    } catch (error) {
      return {
        elements: 0,
        attributes: 0,
        lines,
        characters
      };
    }
  }, [parseXml]);

  const handleContentChange = useCallback((newContent: string) => {
    setState(prev => ({
      ...prev,
      content: newContent,
      error: null,
      stats: calculateStats(newContent)
    }));
  }, [calculateStats]);

  const handleSave = useCallback(async () => {
    if (!state.content.trim()) {
      toast({
        title: "Nothing to Save",
        description: "Please enter XML content to save",
        variant: "destructive"
      });
      return;
    }

    try {
      const blob = new Blob([state.content], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'xml-editor.xml';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "File Saved",
        description: "XML file saved successfully"
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Unable to save file",
        variant: "destructive"
      });
    }
  }, [state.content, toast]);

  const handleClear = useCallback(() => {
    setState(prev => ({
      ...prev,
      content: '',
      error: null,
      stats: {
        elements: 0,
        attributes: 0,
        lines: 0,
        characters: 0
      }
    }));
    toast({
      title: "Cleared",
      description: "Editor content cleared"
    });
  }, [toast]);

  const handlePaste = useCallback(async () => {
    try {
      const pastedText = await pasteFromClipboard();
      setState(prev => ({
        ...prev,
        content: pastedText,
        error: null,
        stats: calculateStats(pastedText)
      }));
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
  }, [pasteFromClipboard, calculateStats, toast]);

  const handleFileUpload = useCallback(async (file: File) => {
    try {
      const content = await uploadFile(file);
      setState(prev => ({
        ...prev,
        content,
        error: null,
        stats: calculateStats(content)
      }));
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
  }, [uploadFile, calculateStats, toast]);

  const handleLoadExample = useCallback((example: typeof XML_EDITOR_EXAMPLES[0]) => {
    setState(prev => ({
      ...prev,
      content: example.content,
      error: null,
      stats: calculateStats(example.content)
    }));
    
    toast({
      title: "Example Loaded",
      description: `${example.name} loaded successfully`
    });
  }, [calculateStats, toast]);

  const handleValidate = useCallback(() => {
    if (!state.content.trim()) {
      toast({
        title: "Nothing to Validate",
        description: "Please enter XML content to validate",
        variant: "destructive"
      });
      return;
    }

    try {
      parseXml(state.content);
      toast({
        title: "XML is Valid",
        description: "XML document is well-formed"
      });
    } catch (error) {
      toast({
        title: "XML Validation Failed",
        description: error instanceof Error ? error.message : 'Invalid XML syntax',
        variant: "destructive"
      });
    }
  }, [state.content, parseXml, toast]);

  const handleFormat = useCallback(() => {
    if (!state.content.trim()) {
      toast({
        title: "Nothing to Format",
        description: "Please enter XML content to format",
        variant: "destructive"
      });
      return;
    }

    try {
      const doc = parseXml(state.content);
      const serializer = new XMLSerializer();
      const formatted = serializer.serializeToString(doc);
      
      // Apply basic formatting
      const lines = formatted.split('\n');
      let indentLevel = 0;
      const formattedLines: string[] = [];
      
      for (let line of lines) {
        line = line.trim();
        if (!line) continue;
        
        // Handle closing tags
        if (line.startsWith('</')) {
          indentLevel = Math.max(0, indentLevel - 1);
        }
        
        // Add indentation
        formattedLines.push('  '.repeat(indentLevel) + line);
        
        // Handle opening tags (but not self-closing)
        if (line.startsWith('<') && !line.startsWith('</') && !line.endsWith('/>')) {
          indentLevel++;
        }
      }
      
      const result = formattedLines.join('\n');
      setState(prev => ({
        ...prev,
        content: result,
        stats: calculateStats(result)
      }));
      
      toast({
        title: "XML Formatted",
        description: "XML content has been formatted"
      });
    } catch (error) {
      toast({
        title: "Formatting Failed",
        description: error instanceof Error ? error.message : 'Please check your XML syntax',
        variant: "destructive"
      });
    }
  }, [state.content, parseXml, calculateStats, toast]);

  const handleMinify = useCallback(() => {
    if (!state.content.trim()) {
      toast({
        title: "Nothing to Minify",
        description: "Please enter XML content to minify",
        variant: "destructive"
      });
      return;
    }

    try {
      const doc = parseXml(state.content);
      const serializer = new XMLSerializer();
      const minified = serializer.serializeToString(doc)
        .replace(/\s+/g, ' ')
        .replace(/> </g, '><')
        .trim();
      
      setState(prev => ({
        ...prev,
        content: minified,
        stats: calculateStats(minified)
      }));
      
      toast({
        title: "XML Minified",
        description: "XML content has been minified"
      });
    } catch (error) {
      toast({
        title: "Minification Failed",
        description: error instanceof Error ? error.message : 'Please check your XML syntax',
        variant: "destructive"
      });
    }
  }, [state.content, parseXml, calculateStats, toast]);

  const handleCopy = useCallback(async () => {
    if (!state.content.trim()) {
      toast({
        title: "Nothing to Copy",
        description: "Please enter XML content to copy",
        variant: "destructive"
      });
      return;
    }

    try {
      await copyToClipboard(state.content);
      toast({
        title: "Copied to Clipboard",
        description: "XML content copied successfully"
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard",
        variant: "destructive"
      });
    }
  }, [state.content, copyToClipboard, toast]);

  // Monaco Editor integration
  const MonacoEditor = React.lazy(() => import('@monaco-editor/react'));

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
            <Button onClick={handleSave} disabled={!state.content.trim()}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
            <Button onClick={handleValidate} disabled={!state.content.trim()}>
              Validate
            </Button>
            <Button onClick={handleFormat} disabled={!state.content.trim()}>
              Format
            </Button>
            <Button onClick={handleMinify} disabled={!state.content.trim()}>
              Minify
            </Button>
            <Button onClick={handleClear} variant="outline">
              <Trash2 className="mr-2 h-4 w-4" />
              Clear
            </Button>
            <Button onClick={handlePaste} variant="outline">
              <Clipboard className="mr-2 h-4 w-4" />
              Paste
            </Button>
            <Button onClick={handleCopy} variant="outline" disabled={!state.content.trim()}>
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </Button>
            <Button onClick={() => document.getElementById('fileInput')?.click()} variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Upload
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

          {/* Examples */}
          <div className="flex flex-wrap gap-2 mb-6">
            {XML_EDITOR_EXAMPLES.map((example, index) => (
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
          {state.content && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800">Elements</h4>
                <p className="text-2xl font-bold text-blue-900">{state.stats.elements}</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-800">Attributes</h4>
                <p className="text-2xl font-bold text-green-900">{state.stats.attributes}</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-semibold text-purple-800">Lines</h4>
                <p className="text-2xl font-bold text-purple-900">{state.stats.lines}</p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h4 className="font-semibold text-orange-800">Characters</h4>
                <p className="text-2xl font-bold text-orange-900">{state.stats.characters}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle>XML Editor</CardTitle>
          <CardDescription>Advanced XML editing with syntax highlighting and validation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button onClick={handleValidate} disabled={!state.content.trim()}>
                Validate XML
              </Button>
              <Button onClick={handleFormat} disabled={!state.content.trim()}>
                Format XML
              </Button>
              <Button onClick={handleMinify} disabled={!state.content.trim()}>
                Minify XML
              </Button>
            </div>
            
            {/* Monaco Editor */}
            <div className="border rounded-lg overflow-hidden">
              <React.Suspense fallback={
                <div className="h-[400px] bg-background flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-sm text-gray-600">Loading editor...</p>
                  </div>
                </div>
              }>
                <MonacoEditor
                  height="400px"
                  language="xml"
                  value={state.content}
                  onChange={handleContentChange}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: true },
                    fontSize: 14,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    insertSpaces: true
                  }}
                />
              </React.Suspense>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}