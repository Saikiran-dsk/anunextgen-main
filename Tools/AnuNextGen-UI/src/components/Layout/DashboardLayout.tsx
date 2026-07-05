import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface LayoutProps {
    children: React.ReactNode;
}

export function DashboardLayout({ children }: LayoutProps) {
    return (
        <div className="flex min-h-screen flex-col">
            <div className="flex flex-1">
                <aside className="fixed hidden h-screen border-r md:block w-64">
                    <Sidebar />
                </aside>
                <main className="flex-1 md:pl-64">
                    <Header />
                    <div className="container py-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
