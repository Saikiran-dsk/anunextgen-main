import React from 'react';
import { useTranslation } from 'react-i18next';
import { Moon, Sun, Globe, Search } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Header() {
    const { t, i18n } = useTranslation();
    const [theme, setTheme] = React.useState<'light' | 'dark'>('light');

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        document.documentElement.classList.toggle('dark');
    };

    const changeLanguage = (lng: string) => {
        i18n.changeLanguage(lng);
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center">
                <div className="mr-4 hidden md:flex">
                    <a className="mr-6 flex items-center space-x-2" href="/">
                        <span className="hidden font-bold sm:inline-block">AnuNextGen</span>
                    </a>
                </div>
                <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
                    <div className="w-full flex-1 md:w-auto md:flex-none">
                        {/* Search Placeholder */}
                    </div>
                    <nav className="flex items-center space-x-2">
                        <div className="relative group">
                            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 py-2 w-9 px-0">
                                <Globe className="h-4 w-4" />
                            </button>
                            <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-background ring-1 ring-black ring-opacity-5 hidden group-hover:block">
                                <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                                    <button onClick={() => changeLanguage('en')} className="block px-4 py-2 text-sm hover:bg-accent w-full text-left">English</button>
                                    <button onClick={() => changeLanguage('es')} className="block px-4 py-2 text-sm hover:bg-accent w-full text-left">Español</button>
                                    <button onClick={() => changeLanguage('pl')} className="block px-4 py-2 text-sm hover:bg-accent w-full text-left">Polski</button>
                                    <button onClick={() => changeLanguage('no')} className="block px-4 py-2 text-sm hover:bg-accent w-full text-left">Norsk</button>
                                    <button onClick={() => changeLanguage('sv')} className="block px-4 py-2 text-sm hover:bg-accent w-full text-left">Svenska</button>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={toggleTheme}
                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-9 py-2 w-9 px-0"
                        >
                            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                            <span className="sr-only">Toggle theme</span>
                        </button>
                    </nav>
                </div>
            </div>
        </header>
    );
}
