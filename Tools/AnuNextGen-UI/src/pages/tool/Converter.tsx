import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import { useTranslation } from 'react-i18next';
import { ArrowLeftRight, Loader2 } from 'lucide-react';

interface ConverterProps {
    toolId: string; // e.g., 'JSON_TO_XML'
    title: string;
    sourceLang: string;
    targetLang: string;
}

export default function Converter({ toolId, title, sourceLang, targetLang }: ConverterProps) {
    const { t } = useTranslation();
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConvert = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:8080/api/tools/execute/${toolId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'text/plain',
                },
                body: input,
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.statusText}`);
            }

            const result = await response.text();
            setOutput(result);
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">{title}</h1>
                <div className="space-x-2">
                    <button
                        onClick={handleConvert}
                        disabled={loading}
                        className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
                    >
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Convert
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-destructive/15 text-destructive px-4 py-2 rounded-md text-sm">
                    Error: {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b flex justify-between">
                        <span>Input ({sourceLang.toUpperCase()})</span>
                        <span className="text-xs text-muted-foreground">{input.length} chars</span>
                    </div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper
                            language={sourceLang}
                            value={input}
                            onChange={(val) => setInput(val || '')}
                            height="100%"
                        />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b flex justify-between">
                        <span>Output ({targetLang.toUpperCase()})</span>
                        <span className="text-xs text-muted-foreground">{output.length} chars</span>
                    </div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper
                            language={targetLang}
                            value={output}
                            readOnly
                            height="100%"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
