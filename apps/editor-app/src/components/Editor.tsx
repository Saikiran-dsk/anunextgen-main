import React, { useEffect, useRef } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { useEditorStore } from '../store/editorStore';

const CodeEditor = () => {
  const { tabs, activeTabId, files, updateFileContent } = useEditorStore();
  const editorRef = useRef<any>(null);

  const activeTab = tabs.find(t => t.id === activeTabId);
  const activeFile = files.find(f => f.id === activeTab?.fileId);

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    
    // Configure Monaco options
    monaco.editor.defineTheme('anu-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#050507',
        'editor.lineHighlightBackground': '#ffffff05',
        'editorLineNumber.foreground': '#333333',
        'editorLineNumber.activeForeground': '#6366f1',
      }
    });
    monaco.editor.setTheme('anu-dark');
  };

  const handleEditorChange = (value: string | undefined) => {
    if (activeFile && value !== undefined) {
      updateFileContent(activeFile.id, value);
    }
  };

  if (!activeFile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center opacity-40 bg-[#050507]">
         <div className="w-24 h-24 rounded-[2.5rem] bg-indigo-500/10 flex items-center justify-center mb-8 rotate-12 border border-indigo-500/20">
            <svg className="text-indigo-400" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>
         </div>
         <h2 className="text-2xl font-bold mb-2">No File Selected</h2>
         <p className="text-sm font-medium">Select a file from the sidebar to start editing</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#050507]">
      <Editor
        height="100%"
        language={activeFile.language.toLowerCase()}
        value={activeFile.content}
        onMount={handleEditorDidMount}
        onChange={handleEditorChange}
        theme="vs-dark"
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          fontFamily: "'Fira Code', 'JetBrains Mono', monospace",
          fontLigatures: true,
          cursorSmoothCaretAnimation: "on",
          smoothScrolling: true,
          padding: { top: 20, bottom: 20 },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          bracketPairColorization: { enabled: true },
          lineNumbersMinChars: 3
        }}
      />
    </div>
  );
};

export default CodeEditor;
