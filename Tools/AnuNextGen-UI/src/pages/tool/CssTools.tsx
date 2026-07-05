import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';

export default function CssTools() {
    const [input, setInput] = useState('body { background: #fff; color: #000; } h1 { font-size: 2rem; }');
    const [output, setOutput] = useState('');

    const handleFormat = () => {
        // Basic CSS formatting
        const formatted = input
            .replace(/\s*\{\s*/g, ' {\n  ')
            .replace(/\;\s*/g, ';\n  ')
            .replace(/\s*\}\s*/g, '\n}\n')
            .replace(/\n\s*\n/g, '\n'); // remove empty lines
        setOutput(formatted);
    };

    const handleMinify = () => {
        setOutput(input.replace(/\s+/g, ' ').replace(/\s*\{\s*/g, '{').replace(/\s*\}\s*/g, '}').replace(/\s*\:\s*/g, ':').replace(/\s*\;\s*/g, ';'));
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">CSS Tools</h1>
                <div className="space-x-2">
                    <button onClick={handleFormat} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">Format</button>
                    <button onClick={handleMinify} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80">Minify</button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Input (CSS)</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="css" value={input} onChange={(val) => setInput(val || '')} height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Output</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="css" value={output} readOnly height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
