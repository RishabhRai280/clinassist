'use client';

import React, { useState } from 'react';
import Sidebar, { SidebarItem } from './Sidebar';
import { Menu } from 'lucide-react';

export default function DashboardLayoutWrapper({ children, sidebarItems, roleLabel, userName }: { children: React.ReactNode; sidebarItems: SidebarItem[]; roleLabel: string; userName?: string }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className="min-h-screen bg-background relative selection:bg-primary/20 flex">
            {/* 1. Global Background Features */}
            <div className="fixed inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none z-0" />
            <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none z-0" />

            {/* 2. Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* 3. Sidebar */}
            <aside className={`
        fixed inset-y-0 left-0 z-40 
        bg-card/80 backdrop-blur-xl border-r border-border shadow-2xl lg:shadow-none
        transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}
        w-64
      `}>
                <Sidebar
                    items={sidebarItems}
                    isCollapsed={isCollapsed}
                    toggleCollapse={() => setIsCollapsed(!isCollapsed)}
                    isMobile={false}
                    onClose={() => setIsSidebarOpen(false)}
                    roleLabel={roleLabel}
                    userName={userName}
                />
            </aside>

            {/* 4. Mobile Menu Toggle */}
            <button
                onClick={() => setIsSidebarOpen(true)}
                className="fixed bottom-6 right-6 lg:hidden z-50 h-14 w-14 bg-primary text-primary-foreground rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform"
            >
                <Menu className="h-6 w-6" />
            </button>

            {/* 5. Main Content Area */}
            <main
                className={`
          flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out relative z-10
          ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'}
        `}
            >
                {/* Header (Optional based on design, but we keep it clean) */}
                <header className="h-16 border-b border-border/50 bg-background/50 backdrop-blur-md sticky top-0 z-30 flex items-center px-6 shadow-sm">
                    <div className="text-sm font-bold text-primary uppercase tracking-wider">{roleLabel} Portal</div>
                </header>
                <div className="p-6 md:p-8 flex-1 animate-fade-in-up">
                    {children}
                </div>
            </main>
        </div>
    );
}
