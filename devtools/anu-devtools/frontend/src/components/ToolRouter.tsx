import React, { useState, useCallback } from 'react';
import { JsonToolsCategory } from './tools/json';
import { XmlToolsCategory } from './tools/xml';
import { YamlToolsCategory } from './tools/yaml';
import { CsvToolsCategory } from './tools/csv';
import { MarkdownToolsCategory } from './tools/markdown';
import { ImageToolsCategory } from './tools/image';
import { DeveloperToolsCategory } from './tools/developer';
import { NetworkToolsCategory } from './tools/network';
import { EncoderToolsCategory } from './tools/encoder';
import { HashToolsCategory } from './tools/hash';
import { TextToolsCategory } from './tools/text';
import { MathToolsCategory } from './tools/math';
import { ColorToolsCategory } from './tools/color';
import { DateTimeToolsCategory } from './tools/datetime';
import { FileToolsCategory } from './tools/file';
import { UrlToolsCategory } from './tools/url';
import { SecurityToolsCategory } from './tools/security';
import { AiToolsCategory } from './tools/ai';
import { UtilitiesToolsCategory } from './tools/utilities';
import { EducationToolsCategory } from './tools/education';
import { AutomationToolsCategory } from './tools/automation';
import { ApiToolsCategory } from './tools/api';

interface ToolRouterProps {
  selectedCategory: string | null;
  searchQuery: string;
}

const ToolRouter: React.FC<ToolRouterProps> = ({ selectedCategory, searchQuery }) => {
  const renderCategory = () => {
    switch (selectedCategory) {
      case 'json': return <JsonToolsCategory />;
      case 'xml': return <XmlToolsCategory />;
      case 'yaml': return <YamlToolsCategory />;
      case 'csv': return <CsvToolsCategory />;
      case 'markdown': return <MarkdownToolsCategory />;
      case 'image': return <ImageToolsCategory />;
      case 'developer': return <DeveloperToolsCategory />;
      case 'network': return <NetworkToolsCategory />;
      case 'encoder': return <EncoderToolsCategory />;
      case 'hash': return <HashToolsCategory />;
      case 'text': return <TextToolsCategory />;
      case 'math': return <MathToolsCategory />;
      case 'color': return <ColorToolsCategory />;
      case 'datetime': return <DateTimeToolsCategory />;
      case 'file': return <FileToolsCategory />;
      case 'url': return <UrlToolsCategory />;
      case 'security': return <SecurityToolsCategory />;
      case 'ai': return <AiToolsCategory />;
      case 'utilities': return <UtilitiesToolsCategory />;
      case 'education': return <EducationToolsCategory />;
      case 'automation': return <AutomationToolsCategory />;
      case 'api': return <ApiToolsCategory />;
      default:
        return (
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-4xl font-bold mb-4">Welcome to ANU DevTools</h1>
            <p className="text-muted-foreground text-lg mb-8 text-center max-w-2xl">
              A privacy-first, all-in-one developer tools platform with 148+ tools across 22 categories.
              Everything runs in your browser with zero data sent to any server.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl">
              <CategoryCard name="JSON Tools" count={6} icon="📝" category="json" />
              <CategoryCard name="XML Tools" count={1} icon="📄" category="xml" />
              <CategoryCard name="YAML Tools" count={1} icon="📋" category="yaml" />
              <CategoryCard name="CSV Tools" count={1} icon="📊" category="csv" />
              <CategoryCard name="Markdown Tools" count={1} icon="📝" category="markdown" />
              <CategoryCard name="Image Tools" count={1} icon="🖼️" category="image" />
              <CategoryCard name="Developer Utils" count={1} icon="🛠️" category="developer" />
              <CategoryCard name="Network Tools" count={1} icon="🌐" category="network" />
            </div>
          </div>
        );
    }
  };

  return <div className="flex-1 overflow-auto">{renderCategory()}</div>;
};

const CategoryCard = ({ name, count, icon, category }: { name: string; count: number; icon: string; category: string }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className={`p-4 rounded-lg border cursor-pointer transition-all ${
        hovered ? 'border-primary bg-accent' : 'hover:border-muted-foreground'
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="text-2xl mb-2">{icon}</div>
      <div className="font-semibold text-sm">{name}</div>
      <div className="text-xs text-muted-foreground">{count} tools</div>
    </div>
  );
};

export default ToolRouter;