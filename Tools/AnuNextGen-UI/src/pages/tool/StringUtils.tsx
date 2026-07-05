import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';

export default function StringUtils() {
    const [input, setInput] = useState('AnuNextGen is Awesome!');
    const [output, setOutput] = useState('');

    const stats = {
        chars: input.length,
        words: input.trim() === '' ? 0 : input.trim().split(/\s+/).length,
        lines: input.split(/\r\n|\r|\n/).length
    };

    const transform = (type: string) => {
        switch (type) {
            case 'upper': setOutput(input.toUpperCase()); break;
            case 'lower': setOutput(input.toLowerCase()); break;
            case 'reverse': setOutput(input.split('').reverse().join('')); break;
            case 'capital': setOutput(input.replace(/\b\w/g, l => l.toUpperCase())); break;
            case 'camel': setOutput(input.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => index === 0 ? word.toLowerCase() : word.toUpperCase()).replace(/\s+/g, '')); break;
            case 'kebab': setOutput(input.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase()); break;
            case 'snake': setOutput(input.replace(/([a-z])([A-Z])/g, '$1_$2').replace(/[\s-]+/g, '_').toLowerCase()); break;
        }
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">String Utilities</h1>
                <div className="flex space-x-2">
                    <span className="text-sm text-muted-foreground self-center mr-4">
                        {stats.chars} chars, {stats.words} words, {stats.lines} lines
                    </span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 pb-2">
                <button onClick={() => transform('upper')} className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/80">UPPERCASE</button>
                <button onClick={() => transform('lower')} className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/80">lowercase</button>
                <button onClick={() => transform('capital')} className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/80">Capitalize</button>
                <button onClick={() => transform('camel')} className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/80">camelCase</button>
                <button onClick={() => transform('kebab')} className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/80">kebab-case</button>
                <button onClick={() => transform('snake')} className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/80">snake_case</button>
                <button onClick={() => transform('reverse')} className="px-3 py-1 bg-secondary text-secondary-foreground rounded text-sm hover:bg-secondary/80">Reverse</button>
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
