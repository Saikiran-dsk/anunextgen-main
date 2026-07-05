import React from 'react';
import type { HttpMethod } from '../../types';

interface MethodBadgeProps {
  method: HttpMethod;
  size?: 'sm' | 'md';
}

export default function MethodBadge({ method, size = 'md' }: MethodBadgeProps) {
  return (
    <span className={`badge-hud method-${method} ${size === 'sm' ? 'text-[9px] px-1' : ''}`}>
      {method}
    </span>
  );
}
