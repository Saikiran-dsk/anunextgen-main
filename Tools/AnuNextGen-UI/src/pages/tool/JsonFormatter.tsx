import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import { Button } from '../../components/ui/button'; // Assuming button exists or will be created
import { useTranslation } from 'react-i18next';
import { PanelLeft, PanelRight, ArrowRightLeft } from 'lucide-react';

export default function JsonFormatter() {
    const { t } = useTranslation();
    const [input, setInput] = useState('{"example": "json"}');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleFormat = () => {
        try {
            const parsed = JSON.parse(input);
            setOutput(JSON.stringify(parsed, null, 2));
            setError(null);
            // TODO: Log audit trail to backend
        } catch (e) {
            setError((e as Error).message);
        }
    };

    const handleMinify = () => {
        try {
            const parsed = JSON.parse(input);
            setOutput(JSON.stringify(parsed));
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    }

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">{t('json_formatter')}</h1>
                <div className="space-x-2">
                    <button onClick={handleFormat} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">
                        Format / Beautify
                    </button>
                    <button onClick={handleMinify} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80">
                        Minify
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
                        <span>Input</span>
                        <span className="text-xs text-muted-foreground">{input.length} chars</span>
                    </div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper
                            language="json"
                            value={input}
                            onChange={(val) => setInput(val || '')}
                            height="100%"
                        />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b flex justify-between">
                        <span>Output</span>
                        <span className="text-xs text-muted-foreground">{output.length} chars</span>
                    </div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper
                            language="json"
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
