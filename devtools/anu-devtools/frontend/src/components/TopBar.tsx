import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Moon, Sun, Star, Github, Menu } from 'lucide-react';

interface TopBarProps {
  onSearch: (query: string) => void;
  onToggleTheme: () => void;
  isDarkMode: boolean;
  currentTool?: string;
}

const TopBar: React.FC<TopBarProps> = ({ onSearch, onToggleTheme, isDarkMode, currentTool }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
  };

  return (
    <div className="h-14 bg-card border-b flex items-center justify-between px-4">
      <div className="flex items-center gap-4 flex-1">
        <Button variant="ghost" size="sm" className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search all tools... (Ctrl+K)"
            value={searchQuery}
            onChange={handleSearch}
            className="pl-10 w-full"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {currentTool && (
          <Badge variant="outline" className="hidden md:flex">
            {currentTool}
          </Badge>
        )}
        <Button variant="ghost" size="sm" onClick={onToggleTheme}>
          {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            <Github className="h-4 w-4" />
          </a>
        </Button>
      </div>
    </div>
  );
};

export default TopBar;