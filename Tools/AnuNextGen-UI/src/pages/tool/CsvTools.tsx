import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import Papa from 'papaparse';

export default function CsvTools() {
    const [input, setInput] = useState('name,age,city\nJohn,30,New York\nJane,25,London');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleToJson = () => {
        try {
            const result = Papa.parse(input, { header: true });
            if (result.errors.length > 0) {
                throw new Error(result.errors[0].message);
            }
            setOutput(JSON.stringify(result.data, null, 2));
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    };

    const handleToHtml = () => {
        try {
            const result = Papa.parse(input, { header: true });
            if (result.errors.length > 0) throw new Error(result.errors[0].message);

            const data = result.data as any[];
            if (data.length === 0) {
                setOutput('<table></table>');
                return;
            }

            const headers = Object.keys(data[0]);
            let html = '<table border="1">\n  <thead>\n    <tr>\n';
            headers.forEach(h => html += `      <th>${h}</th>\n`);
            html += '    </tr>\n  </thead>\n  <tbody>\n';

            data.forEach(row => {
                html += '    <tr>\n';
                headers.forEach(h => html += `      <td>${row[h]}</td>\n`);
                html += '    </tr>\n';
            });
            html += '  </tbody>\n</table>';

            setOutput(html);
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">CSV Tools</h1>
                <div className="space-x-2">
                    <button onClick={handleToJson} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">To JSON</button>
                    <button onClick={handleToHtml} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80">To HTML</button>
                </div>
            </div>
            {error && <div className="bg-destructive/15 text-destructive px-4 py-2 rounded-md text-sm">Error: {error}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Input (CSV)</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="csv" value={input} onChange={(val) => setInput(val || '')} height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Output</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language={output.startsWith('<') ? 'html' : 'json'} value={output} readOnly height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
