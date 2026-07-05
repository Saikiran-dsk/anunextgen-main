import React from 'react';

export interface Note {
  id: string;
  title: string;
  type: 'js' | 'css' | 'html' | 'md' | 'notes' | 'sh';
  content: string;
  updatedAt: string;
  isStarred: boolean;
  isShared: boolean;
  isSaved: boolean;
  sharedBy?: {
    name: string;
    avatar: string;
  };
  size: string;
  accessLevel?: 'Editor' | 'Viewer';
  lastEditedBy?: string;
}
