import React from 'react';
import { motion } from 'motion/react';
import { Document, ICONS } from '../constants';
import { DocumentCard, DocumentListItem } from './DocumentItems';

interface RecentViewProps {
  documents: Document[];
  onDocClick: (doc: Document) => void;
  onRename: (doc: Document) => void;
  onDelete: (doc: Document) => void;
  onToggleStar: (doc: Document) => void;
  onMoveToShared: (doc: Document) => void;
}

export const RecentView: React.FC<RecentViewProps> = ({ documents, onDocClick, onRename, onDelete, onToggleStar, onMoveToShared }) => {
  const todayDocs = documents.slice(0, 2);
  const yesterdayDocs = documents.slice(2, 4);
  const earlierDocs = documents.slice(4);

  return (
    <div className="p-8 max-w-6xl mx-auto w-full">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-5xl font-headline font-extrabold tracking-tight text-on-surface mb-2">Recent</h1>
        <p className="text-on-surface-variant font-label text-sm uppercase tracking-widest opacity-60">Chronological command history</p>
      </motion.div>

      {/* Today Section */}
      <section className="mb-14">
        <div className="flex items-center gap-4 mb-6">
          <h2 className="font-headline font-bold text-lg text-primary">Today</h2>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-outline-variant/50 to-transparent"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {todayDocs.map(doc => (
            <DocumentCard 
              key={doc.id} 
              doc={doc} 
              onClick={() => onDocClick(doc)} 
              onRename={() => onRename(doc)}
              onDelete={() => onDelete(doc)}
              onToggleStar={() => onToggleStar(doc)}
              onMoveToShared={() => onMoveToShared(doc)}
            />
          ))}
        </div>
      </section>

      {/* Yesterday Section */}
      <section className="mb-14">
        <div className="flex items-center gap-4 mb-6">
          <h2 className="font-headline font-bold text-lg text-on-surface-variant">Yesterday</h2>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-outline-variant/30 to-transparent"></div>
        </div>
        <div className="space-y-3">
          {yesterdayDocs.map(doc => (
            <DocumentListItem 
              key={doc.id} 
              doc={doc} 
              onClick={() => onDocClick(doc)} 
              onRename={() => onRename(doc)}
              onDelete={() => onDelete(doc)}
              onToggleStar={() => onToggleStar(doc)}
              onMoveToShared={() => onMoveToShared(doc)}
            />
          ))}
        </div>
      </section>

      {/* Earlier Section */}
      <section className="mb-14">
        <div className="flex items-center gap-4 mb-6">
          <h2 className="font-headline font-bold text-lg text-on-surface-variant">Earlier this week</h2>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-outline-variant/30 to-transparent"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {earlierDocs.map(doc => (
            <motion.div 
              key={doc.id}
              whileHover={{ scale: 1.02, backgroundColor: 'rgba(49, 53, 64, 0.3)' }}
              onClick={() => onDocClick(doc)}
              className="p-4 bg-surface-container/30 border border-outline-variant/10 rounded-xl transition-all cursor-pointer group relative"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-outline group-hover:text-primary transition-colors">
                  <span className="text-xs font-bold">DOC</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onRename(doc); }}
                    className="p-1 text-outline hover:text-primary transition-colors rounded-md hover:bg-surface-container-highest"
                  >
                    <ICONS.Pencil size={12} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(doc); }}
                    className="p-1 text-outline hover:text-error transition-colors rounded-md hover:bg-error/10"
                  >
                    <ICONS.Trash2 size={12} />
                  </button>
                </div>
              </div>
              <h5 className="font-headline text-sm font-bold text-on-surface truncate mb-1 group-hover:text-primary transition-colors">
                {doc.title}
              </h5>
              <p className="text-[10px] font-label text-outline uppercase tracking-widest">
                {new Date(doc.lastModified).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};
