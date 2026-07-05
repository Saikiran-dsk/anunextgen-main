import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import {
    FileJson, FileCode, FileType, Code, Settings, Search, ChevronDown, ChevronRight,
    Database, ShieldCheck, Wand2
} from 'lucide-react';

interface SidebarProps {
    className?: string;
}

export function Sidebar({ className }: SidebarProps) {
    const { t } = useTranslation();
    const location = useLocation();
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedCategories, setExpandedCategories] = useState<string[]>(['json', 'xml', 'converters']);

    const categories = [
        {
            id: 'json',
            label: 'JSON',
            icon: FileJson,
            items: [
                { path: '/json/formatter', label: t('json_formatter') || 'Formatter' },
                { path: '/json/validator', label: 'Validator' },
                { path: '/json/minify', label: 'Minify' },
                { path: '/json/diff', label: 'Diff/Compare' },
            ]
        },
        {
            id: 'xml',
            label: 'XML',
            icon: FileCode,
            items: [
                { path: '/xml/formatter', label: t('xml_formatter') || 'Formatter' },
                { path: '/xml/validator', label: 'Validator' },
            ]
        },
        {
            id: 'html',
            label: 'HTML',
            icon: Code,
            items: [
                { path: '/html/tools', label: 'Formatter / Minify' },
            ]
        },
        {
            id: 'css',
            label: 'CSS',
            icon: FileType,
            items: [
                { path: '/css/tools', label: 'Formatter / Minify' },
            ]
        },
        {
            id: 'yaml',
            label: 'YAML',
            icon: Database,
            items: [
                { path: '/yaml/tools', label: 'Formatter / Validator' },
            ]
        },
        {
            id: 'csv',
            label: 'CSV',
            icon: FileType,
            items: [
                { path: '/csv/tools', label: 'Converter (JSON/HTML)' },
            ]
        },
        {
            id: 'gen',
            label: 'Code Generation',
            icon: FileCode,
            items: [
                { path: '/data/toclass', label: 'Data to Class (JSON->Code)' },
            ]
        },
        {
            id: 'converters',
            label: 'Converters',
            icon: ArrowRightLeft,
            items: [
                { path: '/converter/json-to-xml', label: 'JSON <-> XML' },
                { path: '/converter/json-to-csv', label: 'JSON <-> CSV' },
                { path: '/converter/yaml-to-json', label: 'YAML <-> JSON' },
            ]
        },
        {
            id: 'utils',
            label: 'Utilities',
            icon: Wand2,
            items: [
                { path: '/utils/base64', label: 'Base64' },
                { path: '/utils/url', label: 'URL Encode/Decode' },
                { path: '/utils/jwt', label: 'JWT Decoder' },
                { path: '/utils/string', label: 'String Utils' },
                { path: '/utils/escaper', label: 'Escaper' },
                { path: '/code/formatter', label: 'Code Formatter' },
            ]
        }
    ];

    const toggleCategory = (id: string) => {
        setExpandedCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    return (
        <div className={cn("pb-12 w-64 border-r bg-background h-screen overflow-y-auto", className)}>
            <div className="space-y-4 py-4">
                <div className="px-3 py-2">
                    <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight text-primary">
                        AnuNextGen
                    </h2>
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <input
                            placeholder={t('search_placeholder')}
                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pl-8"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="py-2">
                    {categories.map((category) => (
                        <div key={category.id} className="px-3">
                            <button
                                onClick={() => toggleCategory(category.id)}
                                className="w-full flex items-center justify-between py-2 px-4 text-sm font-medium hover:bg-accent hover:text-accent-foreground rounded-md mb-1"
                            >
                                <div className="flex items-center">
                                    <category.icon className="mr-2 h-4 w-4" />
                                    {category.label}
                                </div>
                                {expandedCategories.includes(category.id) ? (
                                    <ChevronDown className="h-4 w-4" />
                                ) : (
                                    <ChevronRight className="h-4 w-4" />
                                )}
                            </button>
                            {expandedCategories.includes(category.id) && (
                                <div className="ml-4 space-y-1">
                                    {category.items.map((item) => (
                                        <Link
                                            key={item.path}
                                            to={item.path}
                                            className={cn(
                                                "block px-4 py-1.5 text-sm rounded-md transition-colors hover:bg-accent hover:text-accent-foreground",
                                                location.pathname === item.path ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground"
                                            )}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
