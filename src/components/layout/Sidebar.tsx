'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, X, LogOut, UserCircle } from 'lucide-react';

export interface SidebarItem {
    label: string;
    href: string;
    icon: React.ReactNode;
}

interface SidebarProps {
    items: SidebarItem[];
    isCollapsed: boolean;
    toggleCollapse: () => void;
    isMobile: boolean;
    onClose: () => void;
    roleLabel: string;
}

export default function Sidebar({ items, isCollapsed, toggleCollapse, isMobile, onClose, roleLabel }: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => router.push('/');

    return (
        <div className={`
      relative h-full flex flex-col
      bg-card/95 backdrop-blur-xl border-r border-border
      transition-all duration-300 ease-in-out
      ${isCollapsed ? 'w-20' : 'w-64'}
      shadow-2xl
    `}>
            {/* Mobile Header */}
            {isMobile && (
                <div className="flex justify-end p-4 lg:hidden border-b border-border/50">
                    <button onClick={onClose} className="p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full">
                        <X className="h-6 w-6" />
                    </button>
                </div>
            )}

            {/* Navigation Items */}
            <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
                {!isCollapsed && <div className="px-4 mb-2 text-xs font-bold text-muted-foreground/50 uppercase tracking-wider">Menu</div>}

                {items.map((item, index) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={index}
                            href={item.href}
                            onClick={isMobile ? onClose : undefined}
                            className={`
                group flex items-center gap-3 px-3 py-3 rounded-xl font-medium transition-all duration-200 relative
                ${isActive ? 'bg-gradient-to-r from-primary/10 to-primary/5 text-primary shadow-sm ring-1 ring-primary/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}
                ${isCollapsed ? 'justify-center' : ''}
              `}
                            title={isCollapsed ? item.label : ''}
                        >
                            <span className={`transition-transform duration-200 ${isActive ? 'scale-105' : 'group-hover:scale-110'}`}>
                                {item.icon}
                            </span>
                            {!isCollapsed && <span className="truncate">{item.label}</span>}
                            {isActive && !isCollapsed && <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>}
                        </Link>
                    );
                })}
            </div>

            {/* Footer Area with Toggle & Profile */}
            <div className="p-3 border-t border-border/50 bg-muted/20 space-y-2">
                {!isMobile && (
                    <button
                        onClick={toggleCollapse}
                        className={`
              w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider
              text-muted-foreground hover:text-foreground hover:bg-background border border-transparent hover:border-border/50
              transition-all duration-200 group
              ${isCollapsed ? 'justify-center' : ''}
            `}
                    >
                        <div className={`p-1.5 rounded-lg bg-background border border-border group-hover:border-primary/50 transition-colors`}>
                            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                        </div>
                        {!isCollapsed && <span>Collapse Sidebar</span>}
                    </button>
                )}

                <button onClick={handleLogout} className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 ${isCollapsed ? 'justify-center' : ''}`}>
                    <LogOut className="h-5 w-5" />
                    {!isCollapsed && <span>Disconnect</span>}
                </button>

                {!isCollapsed && (
                    <div className="pt-3 border-t border-border/50 flex items-center gap-3 px-2">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary/20 to-blue-500/20 flex items-center justify-center border border-border">
                            <UserCircle className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-bold text-foreground truncate">CAVISTA User</p>
                            <div className="flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                <p className="text-xs text-muted-foreground truncate font-medium">{roleLabel}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
