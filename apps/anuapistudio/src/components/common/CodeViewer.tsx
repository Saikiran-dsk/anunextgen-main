import React from 'react';
import Editor from '@monaco-editor/react';
import { useApiClientStore } from '../../store/apiClientStore';

interface CodeViewerProps {
  content: string;
  language?: 'json' | 'html' | 'text' | 'xml' | 'javascript';
  maxHeight?: string;
  readOnly?: boolean;
}

export default function CodeViewer({ content, language = 'text', readOnly = true }: CodeViewerProps) {
  const theme = useApiClientStore(state => state.theme);
  const formattedContent = React.useMemo(() => {
    if (language === 'json') {
      try {
        return JSON.stringify(JSON.parse(content), null, 2);
      } catch {
        return content;
      }
    }
    return content;
  }, [content, language]);

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <Editor
        height="100%"
        width="100%"
        language={language === 'text' ? 'plaintext' : language}
        theme={theme === 'bruno-light' ? 'light' : 'vs-dark'}
        value={formattedContent}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 13,
          fontFamily: 'var(--font-mono)',
          scrollBeyondLastLine: false,
          renderLineHighlight: 'all',
          cursorBlinking: 'smooth',
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10
          }
        }}
      />
    </div>
  );
}
