import React from 'react';
import { Clock, FileText, Hash } from 'lucide-react';

interface StatusBarProps {
  toolName?: string;
  processingTime?: number;
  charCount?: number;
  encoding?: string;
}

const StatusBar: React.FC<StatusBarProps> = ({
  toolName,
  processingTime,
  charCount,
  encoding = 'UTF-8'
}) => {
  return (
    <div className="h-8 bg-card border-t flex items-center justify-between px-4 text-xs text-muted-foreground">
      <div className="flex items-center gap-4">
        {toolName && (
          <span className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            {toolName}
          </span>
        )}
        {processingTime !== undefined && (
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {processingTime}ms
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        {charCount !== undefined && (
          <span className="flex items-center gap-1">
            <Hash className="h-3 w-3" />
            {charCount.toLocaleString()} chars
          </span>
        )}
        <span>{encoding}</span>
      </div>
    </div>
  );
};

export default StatusBar;