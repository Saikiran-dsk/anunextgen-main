import React from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { useTranslation } from 'react-i18next';

interface MonacoEditorWrapperProps {
    language: string;
    value: string;
    onChange?: (value: string | undefined) => void;
    readOnly?: boolean;
    height?: string;
    className?: string;
}

export function MonacoEditorWrapper({
    language,
    value,
    onChange,
    readOnly = false,
    height = "70vh",
    className
}: MonacoEditorWrapperProps) {
    const { t } = useTranslation();
    // We can detect theme from class 'dark' on html element, but for now simple default
    const theme = document.documentElement.classList.contains('dark') ? 'vs-dark' : 'light';

    const handleEditorDidMount: OnMount = (editor, monaco) => {
        // Optional: Configure editor settings here
    };

    return (
        <div className={className}>
            <Editor
                height={height}
                language={language}
                value={value}
                theme={theme}
                onChange={onChange}
                onMount={handleEditorDidMount}
                options={{
                    readOnly: readOnly,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    fontSize: 14,
                    automaticLayout: true,
                }}
            />
        </div>
    );
}
