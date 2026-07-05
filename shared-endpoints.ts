/**
 * Global Configuration for all Micro-Frontends (MFEs)
 *
 * This file acts as the single source of truth for all API and WebSocket endpoints 
 * used across the AnuNextGen project. 
 *
 * ALL UI applications must route their requests through the API Gateway,
 * which then proxies traffic to downstream services via Spring Cloud Gateway (`TokenRelay`).
 */

// Fallbacks are provided, but these should ideally be set in the .env file of each MFE build (e.g. `VITE_API_GATEWAY_URL`)
const API_BASE = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8888/api';
const WS_BASE = import.meta.env.VITE_WS_GATEWAY_URL || 'ws://localhost:8888/ws';

export const ENDPOINTS = {
  // ─── ANUDOCS SERVICE ─────────────────────────────────────────
  DOCS: {
    DOCUMENTS: `${API_BASE}/documents`,
    WS: `${WS_BASE}/documents`, // STOMP endpoint
  },

  // ─── BOARD / WHITEBOARD SERVICE ──────────────────────────────
  BOARDS: {
    WHITEBOARDS: `${API_BASE}/whiteboards`,
  },

  // ─── DRIVE SERVICE ───────────────────────────────────────────
  DRIVE: {
    BASE: `${API_BASE}/drive`,
  },

  // ─── API CLIENT SERVICE ──────────────────────────────────────
  API_CLIENT: {
    EXECUTE: `${API_BASE}/execute`,
  },

  // ─── TENANT REGISTRATION & MARKETING ───────────────────────
  TENANT: {
    REGISTER: `${API_BASE}/public/tenant/register`,
  }
};
