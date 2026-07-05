import React, { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { Extension, Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import { TextStyle } from '@tiptap/extension-text-style';
import { FontFamily } from '@tiptap/extension-font-family';
import CharacterCount from '@tiptap/extension-character-count';
import { 
  Bold, Italic, Underline as UnderlineIcon, 
  AlignLeft, AlignCenter, AlignRight, 
  List, ListOrdered, Link as LinkIcon,
  ChevronLeft, Save, Star, Share2, MoreVertical,
  Undo, Redo, Download, FileText
} from 'lucide-react';
import { motion } from 'motion/react';
import html2pdf from 'html2pdf.js';
import { Document } from '../constants';

const PageBreak = Node.create({
  name: 'pageBreak',
  group: 'block',
  selectable: true,
  parseHTML() {
    return [{ tag: 'div.page-break' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { class: 'page-break my-[100px] border-t-2 border-dashed border-gray-300 h-10 w-full clear-both' })];
  },
});

const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() {
    return {
      types: ['textStyle'],
    };
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize.replace(/['"]+/g, ''),
            renderHTML: attributes => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },
});

interface EditorProps {
  doc: Document;
  onBack: () => void;
  onSave: (content: string) => void;
  onRename: (title: string) => void;
  onToggleStar: () => void;
}

export const Editor: React.FC<EditorProps> = ({ doc, onBack, onSave, onRename, onToggleStar }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(new Date(doc.lastModified));
  const [title, setTitle] = useState(doc.title);
  const [pageCount, setPageCount] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [wordCount, setWordCount] = useState(0);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      FontFamily,
      FontSize,
      CharacterCount.configure({
        limit: undefined,
      }),
      Link.configure({
        openOnClick: false,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Placeholder.configure({
        placeholder: 'Start typing your document...',
      }),
    ],
    content: doc.content || '',
    onUpdate: ({ editor }) => {
      setPageCount(Math.max(1, Math.ceil((editor.view.dom.scrollHeight || 1056) / 1056)));
      setWordCount(editor.storage.characterCount.words());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const scrollContainer = editor.view.dom.parentElement?.parentElement;
    const handleScroll = () => {
      if (!scrollContainer) return;
      const page = Math.min(pageCount, Math.ceil((scrollContainer.scrollTop + scrollContainer.clientHeight) / 1056));
      setCurrentPage(page);
    };
    scrollContainer?.addEventListener('scroll', handleScroll);
    return () => scrollContainer?.removeEventListener('scroll', handleScroll);
  }, [editor, pageCount]);

  // Auto-save effect for content
  useEffect(() => {
    if (!editor) return;

    const interval = setInterval(() => {
      const currentContent = editor.getHTML();
      if (currentContent !== doc.content) {
        handleSave(currentContent);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [editor, doc.content]);

  const handleSave = async (content: string) => {
    setIsSaving(true);
    await onSave(content);
    setLastSaved(new Date());
    setTimeout(() => setIsSaving(false), 1000);
  };

  const exportToPDF = () => {
    const element = document.getElementById('editor-content');
    if (!element) return;
    const opt = {
      margin:       1,
      filename:     `${title || 'document'}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2 },
      jsPDF:        { unit: 'in' as const, format: 'letter', orientation: 'portrait' as const }
    };
    html2pdf().set(opt).from(element).save();
  };

  const exportToDocx = () => {
    const element = document.getElementById('editor-content');
    if (!element) return;
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML to Word Document</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + element.innerHTML + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${title || 'document'}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  if (!editor) return null;

  return (
    <div className="flex flex-col h-screen bg-surface-container-low">
      {/* Editor Header */}
      <header className="h-16 bg-surface-container border-b border-outline-variant/20 flex items-center px-4 gap-4">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-surface-container-highest rounded-full transition-colors text-on-surface-variant"
        >
          <ChevronLeft size={24} />
        </button>
        
        <div className="flex-1 flex flex-col">
          <div className="flex items-center gap-2">
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                if (title !== doc.title && title.trim()) {
                  onRename(title.trim());
                }
              }}
              className="bg-transparent border-none focus:ring-0 font-headline text-lg font-bold text-on-surface truncate max-w-[400px] p-0"
            />
            <button 
              onClick={onToggleStar}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors ${doc.starred ? 'bg-primary/10 text-primary' : 'hover:bg-surface-container-highest text-outline hover:text-primary'}`}
              title="Favorite"
            >
              <Star size={16} fill={doc.starred ? 'currentColor' : 'none'} />
              <span className="text-xs font-medium">{doc.starred ? 'Favorited' : 'Favorite'}</span>
            </button>
            {isSaving ? (
              <span className="text-[10px] text-outline uppercase tracking-widest animate-pulse ml-2 flex items-center gap-1">
                <Save size={10} />
                Saving...
              </span>
            ) : lastSaved && (
              <span className="text-[10px] text-outline uppercase tracking-widest ml-2">
                Last saved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 text-[11px] text-outline">
            <span>File</span>
            <span>Edit</span>
            <span>View</span>
            <span>Insert</span>
            <span>Format</span>
            <span>Tools</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest text-on-surface rounded-full text-sm font-medium hover:bg-surface-container-highest/80 transition-colors">
              <Download size={16} />
              Export
            </button>
            <div className="absolute right-0 top-full mt-2 w-32 bg-surface-container-high rounded-lg shadow-xl border border-white/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
              <button onClick={exportToPDF} className="w-full text-left px-4 py-2 text-sm hover:bg-surface-container-highest transition-colors">As PDF</button>
              <button onClick={exportToDocx} className="w-full text-left px-4 py-2 text-sm hover:bg-surface-container-highest transition-colors">As DOCX</button>
            </div>
          </div>
          <button 
            onClick={() => handleSave(editor.getHTML())}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest text-on-surface rounded-full text-sm font-medium hover:bg-surface-container-highest/80 transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            Save
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-full text-sm font-medium hover:brightness-110 transition-colors">
            <Share2 size={16} />
            Share
          </button>
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
            JD
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="h-12 bg-surface-container-low border-b border-outline-variant/10 flex items-center px-4 gap-1 overflow-x-auto no-scrollbar">
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} active={false} icon={<Undo size={18} />} />
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} active={false} icon={<Redo size={18} />} />
        <div className="w-[1px] h-6 bg-outline-variant/20 mx-2" />
        
        <select 
          onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
          value={editor.getAttributes('textStyle').fontFamily || ''}
          className="bg-transparent border border-outline-variant/20 rounded-md text-sm text-on-surface-variant focus:ring-1 focus:ring-primary cursor-pointer px-2 py-1 outline-none"
        >
          <option value="">Default Font</option>
          <option value="Arial">Arial</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Courier New">Courier New</option>
          <option value="Georgia">Georgia</option>
          <option value="Verdana">Verdana</option>
        </select>

        <select 
          onChange={(e) => editor.chain().focus().setMark('textStyle', { fontSize: e.target.value }).run()}
          value={editor.getAttributes('textStyle').fontSize || ''}
          className="bg-transparent border border-outline-variant/20 rounded-md text-sm text-on-surface-variant focus:ring-1 focus:ring-primary cursor-pointer px-2 py-1 outline-none w-16 ml-1"
        >
          <option value="">Size</option>
          <option value="12px">12</option>
          <option value="14px">14</option>
          <option value="16px">16</option>
          <option value="18px">18</option>
          <option value="24px">24</option>
          <option value="32px">32</option>
        </select>

        <div className="w-[1px] h-6 bg-outline-variant/20 mx-2" />
        
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleBold().run()} 
          active={editor.isActive('bold')} 
          icon={<Bold size={18} />} 
        />
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleItalic().run()} 
          active={editor.isActive('italic')} 
          icon={<Italic size={18} />} 
        />
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleUnderline().run()} 
          active={editor.isActive('underline')} 
          icon={<UnderlineIcon size={18} />} 
        />
        
        <div className="w-[1px] h-6 bg-outline-variant/20 mx-2" />
        
        <ToolbarButton 
          onClick={() => editor.chain().focus().setTextAlign('left').run()} 
          active={editor.isActive({ textAlign: 'left' })} 
          icon={<AlignLeft size={18} />} 
        />
        <ToolbarButton 
          onClick={() => editor.chain().focus().setTextAlign('center').run()} 
          active={editor.isActive({ textAlign: 'center' })} 
          icon={<AlignCenter size={18} />} 
        />
        <ToolbarButton 
          onClick={() => editor.chain().focus().setTextAlign('right').run()} 
          active={editor.isActive({ textAlign: 'right' })} 
          icon={<AlignRight size={18} />} 
        />
        
        <div className="w-[1px] h-6 bg-outline-variant/20 mx-2" />
        
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleBulletList().run()} 
          active={editor.isActive('bulletList')} 
          icon={<List size={18} />} 
        />
        <ToolbarButton 
          onClick={() => editor.chain().focus().toggleOrderedList().run()} 
          active={editor.isActive('orderedList')} 
          icon={<ListOrdered size={18} />} 
        />
        <ToolbarButton 
          onClick={() => editor.chain().focus().insertContent('<div class="page-break"></div>').run()} 
          active={false} 
          icon={<FileText size={18} />} 
        />
      </div>

      {/* Editor Content */}
      <main className="flex-1 overflow-y-auto p-8 flex flex-col items-center bg-white">
        <div id="editor-content" className="w-full max-w-[816px] min-h-screen bg-white p-[96px] prose prose-slate max-w-none focus:outline-none relative">
          <EditorContent editor={editor} />
          
          {/* Page markers */}
          {Array.from({ length: pageCount - 1 }).map((_, i) => (
            <div key={i} className="absolute left-0 w-full border-t-2 border-dashed border-outline-variant/30 pointer-events-none" style={{ top: `${(i + 1) * 1056}px` }}>
                <span className="absolute -top-6 left-4 text-xs text-outline font-medium">Page {i + 2}</span>
            </div>
          ))}
        </div>
      </main>

      {/* Status Bar */}
      <footer className="h-8 bg-surface-container border-t border-outline-variant/20 flex items-center px-4 justify-between text-xs text-outline">
        <span>{wordCount} words</span>
        <span>Page {currentPage} of {pageCount}</span>
      </footer>
    </div>
  );
};

const ToolbarButton = ({ onClick, active, icon }: { onClick: () => void, active: boolean, icon: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`p-2 rounded-md transition-colors ${active ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:bg-surface-container-highest'}`}
  >
    {icon}
  </button>
);
