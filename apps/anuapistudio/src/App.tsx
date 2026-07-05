import React from 'react';
import AppShell from './components/layout/AppShell';
import { ToastProvider } from './components/common/Toast';
import './index.css';

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}
