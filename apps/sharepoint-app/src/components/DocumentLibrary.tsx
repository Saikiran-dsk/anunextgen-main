import React from 'react';
import { FileText, MoreVertical, History, MessageSquare, Download, CheckCircle, Clock } from 'lucide-react';
import { Document } from '../store/sharepointStore';

interface DocumentListProps {
  documents: Document[];
}

const DocumentLibrary = ({ documents }: DocumentListProps) => {
  return (
    <div className="flex-1 overflow-hidden flex flex-col bg-white">
      <div className="h-14 border-b border-gray-100 flex items-center justify-between px-8 bg-[#fafafa]">
        <div className="flex items-center gap-6">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600">Documents</div>
          <div className="h-4 w-[1px] bg-gray-200" />
          <div className="flex items-center gap-4">
            <button className="text-[10px] font-bold text-gray-500 hover:text-indigo-600 uppercase tracking-widest border-b-2 border-transparent hover:border-indigo-600 py-4 transition-all">All Items</button>
            <button className="text-[10px] font-bold text-gray-400 hover:text-indigo-600 uppercase tracking-widest border-b-2 border-transparent hover:border-indigo-600 py-4 transition-all">Recent</button>
            <button className="text-[10px] font-bold text-gray-400 hover:text-indigo-600 uppercase tracking-widest border-b-2 border-transparent hover:border-indigo-600 py-4 transition-all">Pending Approval</button>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-600/20">
            Upload Document
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
        <table className="w-full text-left border-separate border-spacing-y-3">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
              <th className="px-6 py-2">Name</th>
              <th className="px-6 py-2">Last Modified</th>
              <th className="px-6 py-2">Status</th>
              <th className="px-6 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <tr 
                key={doc.id}
                className="group bg-white border border-gray-100 rounded-2xl hover:shadow-xl hover:shadow-indigo-500/5 transition-all cursor-pointer relative"
              >
                <td className="px-6 py-4 rounded-l-2xl border-y border-l border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
                      <FileText size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-800">{doc.name}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Enterprise PDF</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 border-y border-gray-100">
                  <div className="text-xs text-gray-500 font-medium">
                    {new Date(doc.updatedAt).toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 border-y border-gray-100">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                    <CheckCircle size={10} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Published</span>
                  </div>
                </td>
                <td className="px-6 py-4 rounded-r-2xl border-y border-r border-gray-100 text-right">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button title="Versioning" className="p-2 hover:bg-indigo-50 rounded-xl text-indigo-600 transition-colors">
                      <History size={16} />
                    </button>
                    <button title="Comments" className="p-2 hover:bg-indigo-50 rounded-xl text-indigo-600 transition-colors">
                      <MessageSquare size={16} />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {documents.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 opacity-20 filter grayscale">
            <FileText size={48} className="mb-4" />
            <h2 className="text-2xl font-black uppercase tracking-tighter">No Documents Yet</h2>
            <p className="text-xs max-w-xs text-center font-bold">This library is awaiting it's first enterprise document. Start by uploading a file or creating one from a template.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentLibrary;
