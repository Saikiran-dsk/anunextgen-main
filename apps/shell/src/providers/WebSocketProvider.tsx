import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';

type WebSocketStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

interface WebSocketContextValue {
  status: WebSocketStatus;
  lastError: string | null;
  sendJson: (data: unknown) => void;
  close: () => void;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

export const useWebSocketClient = () => {
  const ctx = useContext(WebSocketContext);
  if (!ctx) {
    return {
      status: 'disconnected' as const,
      lastError: null,
      sendJson: () => {},
      close: () => {},
    };
  }
  return ctx;
};

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const { token, isAuthenticated } = useAuth();
  const socketRef = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<WebSocketStatus>('disconnected');
  const [lastError, setLastError] = useState<string | null>(null);

  const wsUrl = useMemo(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    return `${protocol}://${window.location.host}/ws`;
  }, []);

  const close = () => {
    try {
      socketRef.current?.close();
    } catch {
      // ignore
    } finally {
      socketRef.current = null;
      setStatus('disconnected');
    }
  };

  useEffect(() => {
    // Don’t connect when logged out.
    if (!isAuthenticated) {
      close();
      return;
    }

    // Reconnect on auth token changes.
    close();
    setStatus('connecting');
    setLastError(null);

    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(wsUrl, token ? ['auth', token] : undefined);
    } catch (err: any) {
      setStatus('error');
      setLastError(err?.message ?? 'WebSocket connection failed');
      return;
    }

    socketRef.current = ws;

    ws.onopen = () => {
      setStatus('connected');
      setLastError(null);
    };

    ws.onerror = () => {
      setStatus('error');
      setLastError('WebSocket error');
    };

    ws.onclose = () => {
      socketRef.current = null;
      setStatus('disconnected');
    };

    return () => close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token, wsUrl]);

  const sendJson = (data: unknown) => {
    try {
      const ws = socketRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return;
      ws.send(JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  const value = useMemo<WebSocketContextValue>(
    () => ({ status, lastError, sendJson, close }),
    [status, lastError]
  );

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
}

