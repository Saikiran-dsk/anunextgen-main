import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';

type EscapeType = 'html' | 'xml' | 'js' | 'java' | 'sql';

export default function EscaperTools() {
    const [input, setInput] = useState('<script>alert("hello");</script>');
    const [output, setOutput] = useState('');
    const [type, setType] = useState<EscapeType>('html');

    const escape = (str: string, t: EscapeType) => {
        switch (t) {
            case 'html': return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
            case 'xml': return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
            case 'js': return JSON.stringify(str).slice(1, -1);
            case 'java': return JSON.stringify(str).slice(1, -1).replace(/\"/g, '\\"'); // Basic approximation
            case 'sql': return str.replace(/'/g, "''"); // Basic SQL escape
            default: return str;
        }
    };

    const unescape = (str: string, t: EscapeType) => {
        switch (t) {
            case 'html': return str.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#039;/g, "'").replace(/&amp;/g, "&");
            case 'xml': return str.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&amp;/g, "&");
            case 'js': try { return JSON.parse('"' + str + '"'); } catch { return str; }
            case 'java': try { return JSON.parse('"' + str + '"'); } catch { return str; }
            case 'sql': return str.replace(/''/g, "'");
            default: return str;
        }
    };

    const handleEscape = () => setOutput(escape(input, type));
    const handleUnescape = () => setOutput(unescape(input, type));

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <div className="flex items-center space-x-4">
                    <h1 className="text-2xl font-bold">Escaper</h1>
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value as EscapeType)}
                        className="h-9 w-[150px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                        <option value="html">HTML</option>
                        <option value="xml">XML</option>
                        <option value="js">JavaScript</option>
                        <option value="java">Java</option>
                        <option value="sql">SQL</option>
                    </select>
                </div>
                <div className="space-x-2">
                    <button onClick={handleEscape} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">Escape</button>
                    <button onClick={handleUnescape} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80">Unescape</button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Input</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="text" value={input} onChange={(val) => setInput(val || '')} height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Output</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="text" value={output} readOnly height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
