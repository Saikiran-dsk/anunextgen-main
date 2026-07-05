import { useCallback } from 'react';

export function useAudit() {
    const logExecution = useCallback(async (toolName: string, inputLength: number) => {
        try {
            // Fire and forget - don't block UI
            fetch('http://localhost:8080/api/tools/audit', { // We need to create this endpoint or use existing
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    toolName,
                    user: 'anonymous',
                    inputSize: inputLength,
                    timestamp: new Date().toISOString()
                }),
            }).catch(err => console.error("Audit log failed", err));
        } catch (e) {
            console.error("Audit error", e);
        }
    }, []);

    return { logExecution };
}
