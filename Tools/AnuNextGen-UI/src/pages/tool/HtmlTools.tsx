import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import { useTranslation } from 'react-i18next';

export default function HtmlTools() {
    const { t } = useTranslation();
    const [input, setInput] = useState('<div><h1>Hello</h1><p>World</p></div>');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleFormat = () => {
        // Basic formatting approach, ideally use a library like 'html-beautify' or Monaco's built-in
        try {
            // Simple regex-based formatter for demo, Monaco handles this natively usually via command
            // But since we are setting value to 'output', we need a string transformer.
            // For now, simple indenting or defer to backend if complex.
            // Quick indent hack:
            let pad = 0;
            const formatted = input.replace(/>\s*</g, '>\n<').split('\n').map(node => {
                let indent = 0;
                if (node.match(/.+<\/\w[^>]*>$/)) {
                    indent = 0;
                } else if (node.match(/^<\/\w/) && pad > 0) {
                    pad -= 1;
                } else if (node.match(/^<\w[^>]*[^\/]>.*$/)) {
                    indent = 1;
                } else {
                    indent = 0;
                }
                const p = new Array(pad * 2).fill(' ').join('');
                pad += indent;
                return p + node;
            }).join('\n');
            setOutput(formatted);
            setError(null);
        } catch (e) {
            setError("Formatting failed");
        }
    };

    const handleMinify = () => {
        setOutput(input.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' '));
        setError(null);
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">HTML Tools</h1>
                <div className="space-x-2">
                    <button onClick={handleFormat} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">
                        Format
                    </button>
                    <button onClick={handleMinify} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80">
                        Minify
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Input (HTML)</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="html" value={input} onChange={(val) => setInput(val || '')} height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Output</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="html" value={output} readOnly height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
