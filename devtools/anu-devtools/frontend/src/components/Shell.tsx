import React, { useState, useCallback } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import StatusBar from './StatusBar';
import ToolRouter from './ToolRouter';

const Shell: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentTool, setCurrentTool] = useState<string | undefined>(undefined);

  const handleToggleTheme = useCallback(() => {
    setIsDarkMode(prev => !prev);
    document.documentElement.classList.toggle('dark');
  }, []);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  return (
    <div className={`h-screen flex flex-col ${isDarkMode ? 'dark' : ''}`}>
      <TopBar
        onSearch={handleSearch}
        onToggleTheme={handleToggleTheme}
        isDarkMode={isDarkMode}
        currentTool={currentTool}
      />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          onSelectCategory={setSelectedCategory}
          selectedCategory={selectedCategory}
        />
        <ToolRouter
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
        />
      </div>
      <StatusBar
        toolName={currentTool}
        processingTime={0}
        charCount={0}
      />
    </div>
  );
};

export default Shell;