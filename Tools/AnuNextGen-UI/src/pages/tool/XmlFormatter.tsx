import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import { useTranslation } from 'react-i18next';

export default function XmlFormatter() {
    const { t } = useTranslation();
    const [input, setInput] = useState('<root><child>value</child></root>');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);

    const formatXml = (xml: string) => {
        try {
            // Basic browser-based XML formatting (for now) -> In future use a better library or backend
            const PADDING = '  ';
            const reg = /(>)(<)(\/*)/g;
            let pad = 0;
            let formatted = '';
            xml = xml.replace(reg, '$1\r\n$2$3');
            xml.split('\r\n').forEach((node) => {
                let indent = 0;
                if (node.match(/.+<\/\w[^>]*>$/)) {
                    indent = 0;
                } else if (node.match(/^<\/\w/)) {
                    if (pad !== 0) {
                        pad -= 1;
                    }
                } else if (node.match(/^<\w[^>]*[^\/]>.*$/)) {
                    indent = 1;
                } else {
                    indent = 0;
                }

                let padding = '';
                for (let i = 0; i < pad; i++) {
                    padding += PADDING;
                }
                formatted += padding + node + '\r\n';
                pad += indent;
            });
            return formatted;
        } catch (e) {
            throw new Error("Invalid XML");
        }
    };

    const handleFormat = () => {
        try {
            const formatted = formatXml(input);
            setOutput(formatted);
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    };

    const handleMinify = () => {
        try {
            setOutput(input.replace(/>\s+</g, '><').trim());
            setError(null);
        } catch (e) {
            setError((e as Error).message);
        }
    }

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">{t('xml_formatter')}</h1>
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
                            language="xml"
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
                            language="xml"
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
