export interface ToolCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  toolCount: number;
  tenantFeatures?: string[];
  accessLevel?: 'full' | 'limited' | 'none';
}

export interface ToolOption {
  type: 'string' | 'number' | 'boolean' | 'select' | 'multi-select';
  default: any;
  description: string;
  options?: string[]; // For select types
  min?: number; // For number types
  max?: number; // For number types
  tenantLimits?: {
    min?: number;
    max?: number;
  };
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  tags: string[];
  inputTypes: ('text' | 'file' | 'url')[];
  outputTypes: ('text' | 'file' | 'image' | 'json' | 'xml')[];
  maxFileSize?: number;
  requiresAuth: boolean;
  permissions: string[];
  tenantFeatures?: string[];
  usageLimits?: {
    dailyExecutions?: number;
    fileSizeLimit?: number;
  };
  options?: Record<string, ToolOption>;
  lastUpdated: string;
  version: string;
  isFavorite?: boolean;
}

export interface ToolExecutionRequest {
  input: {
    text?: string;
    file?: File | null;
    url?: string;
  };
  options: Record<string, any>;
  context: {
    userId: string;
    sessionId: string;
    toolVersion: string;
  };
}

export interface ToolExecutionResult {
  toolId: string;
  tenantId: string;
  userId: string;
  sessionId: string;
  output: {
    text?: string;
    file?: File | null;
    image?: string;
    json?: any;
    xml?: string;
  };
  metadata: {
    processingTime: number;
    inputSize: number;
    outputSize: number;
    errors: string[];
    toolVersion: string;
    executionTime: string;
  };
  usageTracking: {
    remainingExecutions: number;
    remainingFileSize: number;
  };
  security: {
    inputSanitized: boolean;
    outputValidated: boolean;
    tenantIsolated: boolean;
  };
}

export interface ToolBatchRequest {
  tenantId: string;
  userId: string;
  sessionId: string;
  requests: ToolExecutionRequest[];
  batchOptions: {
    parallelExecution: boolean;
    timeout: number;
    failFast: boolean;
  };
}

export interface ToolBatchResult {
  tenantId: string;
  userId: string;
  sessionId: string;
  batchId: string;
  responses: ToolExecutionResult[];
  batchSummary: {
    totalTools: number;
    successfulExecutions: number;
    failedExecutions: number;
    totalProcessingTime: number;
    batchCompletedAt: string;
  };
  usageTracking: {
    remainingExecutions: number;
    remainingFileSize: number;
  };
}

export interface ToolUsageSummary {
  tenantId: string;
  summary: {
    totalExecutions: number;
    uniqueUsers: number;
    mostUsedTools: Array<{
      toolId: string;
      executions: number;
      percentage: number;
    }>;
    peakUsage: {
      date: string;
      executions: number;
      concurrentUsers: number;
    };
    averageSessionTime: number;
    storageUsage: {
      totalSize: number;
      fileUploads: number;
      snippets: number;
      favorites: number;
    };
  };
  timeRange: {
    start: string;
    end: string;
  };
}

export interface ToolSearchResult {
  tools: Tool[];
  totalCount: number;
  filters: {
    categories?: string[];
    searchTerm?: string;
    sortBy?: string;
    limit?: number;
  };
}