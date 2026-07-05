import React, { useState, useEffect } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import { quicktype, InputData, jsonInputForTargetLanguage, JSONSchemaInput, FetchingJSONSchemaStore } from "quicktype-core";

export default function DataToClass() {
    const [input, setInput] = useState('{"name": "AnuNextGen", "version": 1, "features": ["json", "xml"]}');
    const [output, setOutput] = useState('');
    const [language, setLanguage] = useState('java');
    const [className, setClassName] = useState('GeneratedClass');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const languages = [
        { value: 'java', label: 'Java' },
        { value: 'cs', label: 'C#' },
        { value: 'typescript', label: 'TypeScript' },
        { value: 'go', label: 'Go' },
        { value: 'rust', label: 'Rust' },
        { value: 'python', label: 'Python' },
        { value: 'c++', label: 'C++' },
        { value: 'swift', label: 'Swift' },
        { value: 'kotlin', label: 'Kotlin' },
        { value: 'dart', label: 'Dart' },
    ];

    const generateCode = async () => {
        setLoading(true);
        setError(null);
        try {
            const jsonInput = jsonInputForTargetLanguage(language);
            await jsonInput.addSource({
                name: className,
                samples: [input]
            });

            const inputData = new InputData();
            inputData.addInput(jsonInput);

            const result = await quicktype({
                inputData,
                lang: language,
                rendererOptions: { "package": "com.anunextgen" }
            });

            setOutput(result.lines.join('\n'));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <div className="flex items-center space-x-4">
                    <h1 className="text-2xl font-bold">Data to Code</h1>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="h-9 w-[150px] rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                        {languages.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                    </select>
                    <input
                        type="text"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        placeholder="Class Name"
                        className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                </div>
                <button onClick={generateCode} disabled={loading} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                    {loading ? 'Generating...' : 'Generate'}
                </button>
            </div>

            {error && <div className="bg-destructive/15 text-destructive px-4 py-2 rounded-md text-sm">Error: {error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Input (JSON)</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="json" value={input} onChange={(val) => setInput(val || '')} height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Output ({language})</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language={language === 'cs' ? 'csharp' : language} value={output} readOnly height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
