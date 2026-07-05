import React from 'react';
import { Folder, FileText, Image as ImageIcon, FileCode, MoreVertical, Download, Trash2, Edit2 } from 'lucide-react';
import { DriveFile, Folder as FolderType } from '../store/driveStore';

interface FileGridProps {
  files: DriveFile[];
  folders: FolderType[];
  onFolderClick: (id: number) => void;
  onFileDelete: (id: number) => void;
}

const FileGrid = ({ files, folders, onFolderClick, onFileDelete }: FileGridProps) => {
  const getFileIcon = (mime: string) => {
    if (mime.includes('image')) return <ImageIcon className="text-pink-500" />;
    if (mime.includes('code') || mime.includes('json')) return <FileCode className="text-blue-500" />;
    return <FileText className="text-gray-500" />;
  };

  return (
    <div className="p-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 overflow-y-auto custom-scrollbar">
      {folders.map((folder) => (
        <div 
          key={folder.id}
          onDoubleClick={() => onFolderClick(folder.id)}
          className="group p-4 bg-white border border-gray-100 rounded-2xl hover:shadow-xl hover:shadow-gray-200/50 transition-all cursor-pointer border-b-4 border-b-blue-500/10"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
              <Folder size={24} fill="currentColor" fillOpacity={0.2} />
            </div>
            <button className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-gray-50 rounded-lg text-gray-400 transition-opacity">
              <MoreVertical size={16} />
            </button>
          </div>
          <h3 className="text-sm font-bold text-gray-800 truncate">{folder.name}</h3>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-black">Folder</p>
        </div>
      ))}

      {files.map((file) => (
        <div 
          key={file.id}
          className="group p-4 bg-white border border-gray-100 rounded-2xl hover:shadow-xl hover:shadow-gray-200/50 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
              {getFileIcon(file.mimeType)}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-400">
                <Download size={14} />
              </button>
              <button 
                onClick={() => onFileDelete(file.id)}
                className="p-1.5 hover:bg-red-50 rounded-lg text-red-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-gray-800 truncate">{file.name}</h3>
          <div className="flex items-center justify-between mt-2">
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black">
              {(file.size / 1024).toFixed(1)} KB
            </p>
            <p className="text-[10px] text-gray-400 font-medium">
              {new Date(file.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      ))}

      {(folders.length === 0 && files.length === 0) && (
        <div className="col-span-full py-24 flex flex-col items-center justify-center text-center opacity-20 filter grayscale">
          <Cloud size={64} className="mb-4" />
          <h2 className="text-2xl font-black tracking-tighter uppercase">Space is Empty</h2>
          <p className="text-sm">Drag and drop files to upload and populate your drive</p>
        </div>
      )}
    </div>
  );
};

export default FileGrid;
