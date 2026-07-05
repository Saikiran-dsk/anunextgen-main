import React from 'react';
import { motion } from 'motion/react';
import { Document, ViewType } from '../constants';
import { DocumentListItem } from './DocumentItems';

interface ListViewProps {
  viewType: ViewType;
  documents: Document[];
  onDocClick: (doc: Document) => void;
  onRename: (doc: Document) => void;
  onDelete: (doc: Document) => void;
  onToggleStar: (doc: Document) => void;
  onMoveToShared: (doc: Document) => void;
}

export const ListView: React.FC<ListViewProps> = ({ viewType, documents, onDocClick, onRename, onDelete, onToggleStar, onMoveToShared }) => {
  const getFilteredDocs = () => {
    switch (viewType) {
      case 'shared':
        return documents.filter(doc => doc.owner.name !== 'You');
      case 'starred':
        return documents.filter(doc => doc.starred);
      case 'all':
      default:
        return documents;
    }
  };

  const getViewTitle = () => {
    switch (viewType) {
      case 'shared': return 'Shared with me';
      case 'starred': return 'Starred';
      case 'all': return 'All Documents';
      default: return 'Documents';
    }
  };

  const getViewSubtitle = () => {
    switch (viewType) {
      case 'shared': return 'Collaborative workspace assets';
      case 'starred': return 'Priority command documents';
      case 'all': return 'Complete archival history';
      default: return 'Document repository';
    }
  };

  const docs = getFilteredDocs();

  return (
    <div className="p-8 max-w-6xl mx-auto w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-5xl font-headline font-extrabold tracking-tight text-on-surface mb-2">{getViewTitle()}</h1>
        <p className="text-on-surface-variant font-label text-sm uppercase tracking-widest opacity-60">{getViewSubtitle()}</p>
      </motion.div>

      <div className="space-y-3">
        {docs.length > 0 ? (
          docs.map(doc => (
            <DocumentListItem 
              key={doc.id} 
              doc={doc} 
              onClick={() => onDocClick(doc)} 
              onRename={() => onRename(doc)}
              onDelete={() => onDelete(doc)}
              onToggleStar={() => onToggleStar(doc)}
              onMoveToShared={() => onMoveToShared(doc)}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-outline opacity-40">
            <p className="font-headline uppercase tracking-widest text-sm italic">No documents found in this sector</p>
          </div>
        )}
      </div>
    </div>
  );
};
