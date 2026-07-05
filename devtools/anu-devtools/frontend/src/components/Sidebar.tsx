import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Search, ChevronRight, ChevronDown, Star, Clock } from 'lucide-react';

const categories = [
  { id: 'json', name: 'JSON Tools', count: 6, icon: '📝' },
  { id: 'xml', name: 'XML Tools', count: 1, icon: '📄' },
  { id: 'yaml', name: 'YAML Tools', count: 1, icon: '📋' },
  { id: 'csv', name: 'CSV Tools', count: 1, icon: '📊' },
  { id: 'markdown', name: 'Markdown Tools', count: 1, icon: '📝' },
  { id: 'image', name: 'Image Tools', count: 1, icon: '🖼️' },
  { id: 'developer', name: 'Developer Utilities', count: 1, icon: '🛠️' },
  { id: 'network', name: 'Network Tools', count: 1, icon: '🌐' },
  { id: 'encoder', name: 'Encoders & Decoders', count: 1, icon: '🔐' },
  { id: 'hash', name: 'Hash & Crypto Tools', count: 1, icon: '🔒' },
  { id: 'text', name: 'Text & String Tools', count: 1, icon: '📝' },
  { id: 'math', name: 'Number & Math Tools', count: 1, icon: '🔢' },
  { id: 'color', name: 'Color Tools', count: 1, icon: '🎨' },
  { id: 'datetime', name: 'Date & Time Tools', count: 4, icon: '📅' },
  { id: 'file', name: 'File & Data Tools', count: 3, icon: '📁' },
  { id: 'url', name: 'URL & Web Tools', count: 3, icon: '🔗' },
  { id: 'security', name: 'Security & Privacy Tools', count: 2, icon: '🛡️' },
  { id: 'ai', name: 'AI & ML Tools', count: 2, icon: '🤖' },
  { id: 'utilities', name: 'Utilities & Miscellaneous', count: 2, icon: '🧰' },
  { id: 'education', name: 'Educational & Learning Tools', count: 2, icon: '📚' },
  { id: 'automation', name: 'Automation & Workflow Tools', count: 2, icon: '⚙️' },
  { id: 'api', name: 'API & Integration Tools', count: 2, icon: '🔌' },
];

interface SidebarProps {
  onSelectCategory: (categoryId: string) => void;
  selectedCategory: string | null;
}

const Sidebar: React.FC<SidebarProps> = ({ onSelectCategory, selectedCategory }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['json']));

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  return (
    <div className="w-64 bg-muted h-full flex flex-col border-r">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-lg mb-3">ANU DevTools</h2>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search tools..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 text-sm"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          <button
            onClick={() => onSelectCategory(null)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm ${
              selectedCategory === null ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
            }`}
          >
            <span>🏠</span>
            <span>All Tools</span>
          </button>

          <div className="pt-2">
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase">
              <Star className="h-3 w-3" />
              Favorites
            </div>
            <div className="px-3 py-1 text-sm text-muted-foreground">No favorites yet</div>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase">
              <Clock className="h-3 w-3" />
              Recent
            </div>
            <div className="px-3 py-1 text-sm text-muted-foreground">No recent tools</div>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase">
              Categories
            </div>
            {filteredCategories.map((category) => (
              <div key={category.id}>
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm hover:bg-accent"
                >
                  {expandedCategories.has(category.id) ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span>{category.icon}</span>
                  <span className="flex-1 text-left">{category.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {category.count}
                  </Badge>
                </button>
                {expandedCategories.has(category.id) && (
                  <div className="pl-8 pr-3 space-y-1">
                    <button
                      onClick={() => onSelectCategory(category.id)}
                      className={`w-full text-left px-2 py-1 rounded text-sm ${
                        selectedCategory === category.id
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-accent text-muted-foreground'
                      }`}
                    >
                      All {category.name}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default Sidebar;