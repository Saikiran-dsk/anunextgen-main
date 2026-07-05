import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FileJson, FileCode, FileType, Wand2, ArrowRight, Code, Database, Settings } from 'lucide-react';

export default function Home() {
    const { t } = useTranslation();

    const categories = [
        {
            title: 'JSON Tools',
            icon: FileJson,
            color: 'text-yellow-500',
            items: [
                { name: 'Formatter', path: '/json/formatter' },
                { name: 'Converter', path: '/converter/json-to-xml' },
            ]
        },
        {
            title: 'XML Tools',
            icon: FileCode,
            color: 'text-blue-500',
            items: [
                { name: 'Formatter', path: '/xml/formatter' },
                { name: 'Converter', path: '/converter/xml-to-json' },
            ]
        },
        {
            title: 'Web Tools',
            icon: Code,
            color: 'text-orange-500',
            items: [
                { name: 'HTML Tools', path: '/html/tools' },
                { name: 'CSS Tools', path: '/css/tools' },
                { name: 'URL Encoder', path: '/utils/url' },
            ]
        },
        {
            title: 'Data & Cloud',
            icon: Database,
            color: 'text-green-500',
            items: [
                { name: 'YAML Tools', path: '/yaml/tools' },
                { name: 'CSV Tools', path: '/csv/tools' },
                { name: 'Data to Code', path: '/data/toclass' },
            ]
        },
        {
            title: 'Utilities',
            icon: Settings,
            color: 'text-purple-500',
            items: [
                { name: 'Base64', path: '/utils/base64' },
                { name: 'JWT Decoder', path: '/utils/jwt' },
                { name: 'String Utils', path: '/utils/string' },
                { name: 'Escaper', path: '/utils/escaper' },
                { name: 'Code Formatter', path: '/code/formatter' },
            ]
        }
    ];

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">{t('welcome')}</h1>
                <p className="text-muted-foreground">
                    Select a tool to get started. All processing is locally secure.
                </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => (
                    <div key={category.title} className="group relative rounded-lg border p-6 bg-card text-card-foreground shadow-sm">
                        <div className={`p-2 w-fit rounded-md bg-accent mb-4 ${category.color}`}>
                            <category.icon className="h-6 w-6" />
                        </div>
                        <h3 className="font-semibold text-lg mb-2">{category.title}</h3>
                        <ul className="space-y-1">
                            {category.items.map((item) => (
                                <li key={item.name}>
                                    <Link to={item.path} className="text-sm text-muted-foreground hover:text-primary flex items-center">
                                        <ArrowRight className="h-3 w-3 mr-2" />
                                        {item.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}
