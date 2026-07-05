import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import yaml from 'js-yaml';

export default function YamlTools() {
    const [input, setInput] = useState('name: AnuNextGen\nversion: 1.0.0\nfeatures:\n  - json\n  - xml');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleValidate = () => {
        try {
            yaml.load(input);
            setOutput("Valid YAML");
            setError(null);
        } catch (e) {
            setError((e as Error).message);
            setOutput('');
        }
    };

    const handleToJson = () => {
        try {
            const obj = yaml.load(input);
            setOutput(JSON.stringify(obj, null, 2));
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">YAML Tools</h1>
                <div className="space-x-2">
                    <button onClick={handleValidate} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">Validate</button>
                    <button onClick={handleToJson} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80">To JSON</button>
                </div>
            </div>
            {error && <div className="bg-destructive/15 text-destructive px-4 py-2 rounded-md text-sm">Error: {error}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Input (YAML)</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="yaml" value={input} onChange={(val) => setInput(val || '')} height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Output</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language={output.startsWith('{') ? 'json' : 'text'} value={output} readOnly height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
