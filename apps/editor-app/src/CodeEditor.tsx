import React from 'react';
import Sidebar from './components/Sidebar';
import TabsBar from './components/TabsBar';
import Editor from './components/Editor';
import SearchPanel from './components/SearchPanel';

const CodeEditor = () => {
  return (
    <div className="flex h-screen bg-[#050507] overflow-hidden text-gray-200">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TabsBar />
        <Editor />
        <SearchPanel />
      </div>
    </div>
  );
};

export default CodeEditor;
