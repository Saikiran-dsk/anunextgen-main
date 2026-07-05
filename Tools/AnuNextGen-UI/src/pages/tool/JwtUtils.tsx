import React, { useState } from 'react';
import { MonacoEditorWrapper } from '../../components/MonacoEditorWrapper';
import { jwtDecode } from "jwt-decode";

export default function JwtUtils() {
    const [input, setInput] = useState('');
    const [header, setHeader] = useState('');
    const [payload, setPayload] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleDecode = () => {
        try {
            if (!input) throw new Error("Input is empty");
            const decodedHeader = jwtDecode(input, { header: true });
            const decodedPayload = jwtDecode(input);

            setHeader(JSON.stringify(decodedHeader, null, 2));
            setPayload(JSON.stringify(decodedPayload, null, 2));
            setError(null);
        } catch (e) {
            setError("Invalid JWT Token: " + (e as Error).message);
            setHeader('');
            setPayload('');
        }
    };

    return (
        <div className="flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-2 border-b">
                <h1 className="text-2xl font-bold">JWT Decoder</h1>
                <button onClick={handleDecode} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90">
                    Decode
                </button>
            </div>

            {error && <div className="bg-destructive/15 text-destructive px-4 py-2 rounded-md text-sm">{error}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Encoded Token</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="text" value={input} onChange={(val) => setInput(val || '')} height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Header</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="json" value={header} readOnly height="100%" />
                    </div>
                </div>
                <div className="flex flex-col border rounded-md overflow-hidden">
                    <div className="bg-muted px-4 py-2 text-sm font-medium border-b">Payload</div>
                    <div className="flex-1 bg-background">
                        <MonacoEditorWrapper language="json" value={payload} readOnly height="100%" />
                    </div>
                </div>
            </div>
        </div>
    );
}
