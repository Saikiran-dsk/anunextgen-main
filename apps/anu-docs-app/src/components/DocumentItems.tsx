import React from 'react';
import { motion } from 'motion/react';
import { Document, ICONS } from '../constants';

interface DocumentCardProps {
  doc: Document;
  onClick: () => void;
  onRename?: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
  onToggleStar?: (e: React.MouseEvent) => void;
  onMoveToShared?: (e: React.MouseEvent) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({ doc, onClick, onRename, onDelete, onToggleStar, onMoveToShared }) => {
  const getIcon = () => {
    switch (doc.type) {
      case 'spec': return <ICONS.Rocket className="w-5 h-5" />;
      case 'technical': return <ICONS.Terminal className="w-5 h-5" />;
      case 'proposal': return <ICONS.BarChart3 className="w-5 h-5" />;
      case 'legal': return <ICONS.ShieldCheck className="w-5 h-5" />;
      default: return <ICONS.FileText className="w-5 h-5" />;
    }
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="group relative bg-surface-container-low p-6 rounded-2xl hover:bg-surface-container-high transition-all duration-300 cursor-pointer border border-white/5"
    >
      <div className="absolute left-0 top-6 bottom-6 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300 rounded-r-full" />
      
      <div className="flex items-start justify-between mb-4">
        <div className="p-2.5 rounded-xl bg-surface-container-highest text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
          {getIcon()}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onToggleStar && (
            <button 
              onClick={(e) => { e.stopPropagation(); onToggleStar(e); }}
              className={`p-1.5 transition-colors rounded-lg hover:bg-surface-container-highest ${doc.starred ? 'text-tertiary' : 'text-outline hover:text-tertiary'}`}
              title={doc.starred ? 'Unstar' : 'Star'}
            >
              <ICONS.Star size={16} fill={doc.starred ? 'currentColor' : 'none'} />
            </button>
          )}
          {onMoveToShared && (
            <button 
              onClick={(e) => { e.stopPropagation(); onMoveToShared(e); }}
              className="p-1.5 text-outline hover:text-primary transition-colors rounded-lg hover:bg-surface-container-highest"
              title="Move to Shared"
            >
              <ICONS.Share2 size={16} />
            </button>
          )}
          {onRename && (
            <button 
              onClick={(e) => { e.stopPropagation(); onRename(e); }}
              className="p-1.5 text-outline hover:text-primary transition-colors rounded-lg hover:bg-surface-container-highest"
              title="Rename"
            >
              <ICONS.Pencil size={16} />
            </button>
          )}
          {onDelete && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(e); }}
              className="p-1.5 text-outline hover:text-error transition-colors rounded-lg hover:bg-error/10"
              title="Delete"
            >
              <ICONS.Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      <h3 className="font-headline font-bold text-on-surface mb-1 truncate group-hover:text-primary transition-colors">
        {doc.title}
      </h3>
      
      {doc.description && (
        <p className="text-on-surface-variant text-sm line-clamp-2 font-body mb-6 opacity-70">
          {doc.description}
        </p>
      )}

      <div className="flex items-center justify-between text-[11px] font-label text-outline uppercase tracking-wider mt-auto">
        <div className="flex items-center gap-2">
          <img src={doc.owner.avatar} alt={doc.owner.name} className="w-5 h-5 rounded-full" />
          <span>{doc.owner.name === 'You' ? 'Edited by You' : doc.owner.name}</span>
        </div>
        {doc.timeSpent && <span>{doc.timeSpent} spent</span>}
      </div>
    </motion.div>
  );
};

export const DocumentListItem: React.FC<DocumentCardProps> = ({ doc, onClick, onRename, onDelete, onToggleStar, onMoveToShared }) => {
  return (
    <motion.div 
      whileHover={{ x: 4 }}
      onClick={onClick}
      className="flex items-center p-4 bg-surface-container-lowest rounded-xl hover:bg-surface-container-low transition-all border border-transparent hover:border-outline-variant/20 cursor-pointer group"
    >
      <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-outline group-hover:text-primary transition-colors mr-4">
        <ICONS.FileText size={20} />
      </div>
      <div className="flex-1">
        <h4 className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">
          {doc.title}
        </h4>
        <div className="flex items-center gap-3 text-xs text-outline font-label uppercase tracking-wider mt-0.5">
          <span>{new Date(doc.lastModified).toLocaleDateString()}</span>
          <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
          <span>{doc.owner.name === 'You' ? 'Edited by You' : `Last activity by ${doc.owner.name}`}</span>
        </div>
      </div>
      <div className="flex items-center gap-8">
        {doc.timeSpent && (
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-label text-outline uppercase tracking-widest">Time Invested</p>
            <p className="text-sm font-headline font-bold text-on-surface">{doc.timeSpent}</p>
          </div>
        )}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onToggleStar && (
            <button 
              onClick={(e) => { e.stopPropagation(); onToggleStar(e); }}
              className={`p-2 transition-colors rounded-lg hover:bg-surface-container-highest ${doc.starred ? 'text-tertiary' : 'text-outline hover:text-tertiary'}`}
              title={doc.starred ? 'Unstar' : 'Star'}
            >
              <ICONS.Star size={18} fill={doc.starred ? 'currentColor' : 'none'} />
            </button>
          )}
          {onMoveToShared && (
            <button 
              onClick={(e) => { e.stopPropagation(); onMoveToShared(e); }}
              className="p-2 text-outline hover:text-primary transition-colors rounded-lg hover:bg-surface-container-highest"
              title="Move to Shared"
            >
              <ICONS.Share2 size={18} />
            </button>
          )}
          {onRename && (
            <button 
              onClick={(e) => { e.stopPropagation(); onRename(e); }}
              className="p-2 text-outline hover:text-primary transition-colors rounded-lg hover:bg-surface-container-highest"
              title="Rename"
            >
              <ICONS.Pencil size={18} />
            </button>
          )}
          {onDelete && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(e); }}
              className="p-2 text-outline hover:text-error transition-colors rounded-lg hover:bg-error/10"
              title="Delete"
            >
              <ICONS.Trash2 size={18} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
