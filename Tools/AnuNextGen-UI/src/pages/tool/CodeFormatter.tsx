import React, { useState, useRef } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import { EditorProps } from '@monaco-editor/react';

export default function CodeFormatter() {
    const [language, setLanguage] = useState('javascript');
    const [input, setInput] = useState('function foo() {console.log("bar");}');
    const editorRef = useRef<any>(null);

    const languages = [
        { value: 'javascript', label: 'JavaScript' },
        { value: 'typescript', label: 'TypeScript' },
        { value: 'html', label: 'HTML' },
        { value: 'css', label: 'CSS' },
        { value: 'json', label: 'JSON' },
        { value: 'java', label: 'Java' },
        { value: 'python', label: 'Python' },
        { value: 'c#', label: 'C#' },
        { value: 'php', label: 'PHP' },
        { value: 'go', label: 'Go' },
        { value: 'rust', label: 'Rust' },
        { value: 'sql', label: 'SQL' },
        { value: 'xml', label: 'XML' },
        { value: 'yaml', label: 'YAML' },
    ];

    const handleEditorDidMount = (editor: any) => {
        editorRef.current = editor;
    };

    const handleFormat = () => {
        if (editorRef.current) {
            editorRef.current.getAction('editor.action.formatDocument').run();
        }
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <div className="flex items-center space-x-4">
                    <h1 className="text-2xl font-bold">Code Formatter</h1>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="h-9 w-[150px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                        {languages.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                    </select>
                </div>
                <button onClick={handleFormat} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">
                    Format (Native)
                </button>
            </div>

            <div className="flex flex-col border rounded-md overflow-hidden flex-1">
                <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Editor</div>
                <div className="flex-1 bg-background">
                    <MonacoEditorWrapper
                        language={language === 'c#' ? 'csharp' : language}
                        value={input}
                        onChange={(val) => setInput(val || '')}
                        height="100%"
                        onMount={handleEditorDidMount}
                    />
                </div>
            </div>
        </div>
    );
}
