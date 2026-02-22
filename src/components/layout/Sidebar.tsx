"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  LogOut,
  UserCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";

export interface SidebarItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  children?: SidebarItem[];
}

interface SidebarProps {
  items: SidebarItem[];
  isCollapsed: boolean;
  toggleCollapse: () => void;
  isMobile: boolean;
  onClose: () => void;
  roleLabel: string;
  userName?: string;
}

export default function Sidebar({
  items,
  isCollapsed,
  toggleCollapse,
  isMobile,
  onClose,
  roleLabel,
  userName = "ClinAssist User",
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logOut } = useAuth();

  const handleLogout = async () => {
    try {
      await logOut();
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      router.push("/");
    }
  };

  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  useEffect(() => {
    items.forEach((item) => {
      if (
        item.children?.some(
          (child) =>
            pathname === child.href || pathname.startsWith(child.href + "/"),
        )
      ) {
        setExpandedItems((prev) =>
          prev.includes(item.label) ? prev : [...prev, item.label],
        );
      }
    });
  }, [pathname, items]);

  const toggleExpand = (label: string) => {
    setExpandedItems((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label],
    );
  };

  const getIsActive = (item: SidebarItem): boolean => {
    if (item.children && item.children.length > 0) {
      return item.children.some(
        (child) =>
          pathname === child.href || pathname.startsWith(child.href + "/"),
      );
    }
    return (
      pathname === item.href ||
      (item.href.split("/").length > 2 && pathname.startsWith(item.href))
    );
  };

  return (
    <div
      className={`
      relative h-full flex flex-col
      bg-card/95 backdrop-blur-xl border-r border-border
      transition-all duration-300 ease-in-out
      ${isCollapsed ? "w-20" : "w-64"}
      shadow-2xl
    `}
    >
      {/* Sidebar Header with Logo */}
      <div className={`p-6 border-b border-border/50 flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}>
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/LOGO.png"
            alt="ClinAssist Logo"
            width={32}
            height={32}
            className="rounded-lg object-contain"
          />
          {!isCollapsed && (
            <span className="font-bold text-xl text-primary tracking-tight">
              ClinAssist
            </span>
          )}
        </Link>
      </div>
      {/* Mobile Header */}
      {isMobile && (
        <div className="flex justify-end p-4 lg:hidden border-b border-border/50">
          <button
            onClick={onClose}
            className="p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {!isCollapsed && (
          <div className="px-4 mb-2 text-xs font-bold text-muted-foreground/50 uppercase tracking-wider">
            Menu
          </div>
        )}

        {items.map((item, index) => {
          const isActive = getIsActive(item);
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = expandedItems.includes(item.label);

          if (hasChildren) {
            if (isCollapsed) {
              return (
                <Link
                  key={index}
                  href={item.href}
                  className={`group flex items-center justify-center gap-3 px-3 py-3 rounded-xl font-medium transition-all duration-200 relative ${isActive ? "bg-gradient-to-r from-primary/10 to-primary/5 text-primary shadow-sm ring-1 ring-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  title={item.label}
                >
                  <span
                    className={`transition-transform duration-200 ${isActive ? "scale-105" : "group-hover:scale-110"}`}
                  >
                    {item.icon}
                  </span>
                </Link>
              );
            }
            return (
              <div key={index}>
                <button
                  onClick={() => toggleExpand(item.label)}
                  className={`w-full group flex items-center gap-3 px-3 py-3 rounded-xl font-medium transition-all duration-200 relative ${isActive ? "bg-gradient-to-r from-primary/10 to-primary/5 text-primary shadow-sm ring-1 ring-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                >
                  <span
                    className={`transition-transform duration-200 ${isActive ? "scale-105" : "group-hover:scale-110"}`}
                  >
                    {item.icon}
                  </span>
                  <span className="flex-1 text-left truncate">
                    {item.label}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                  />
                </button>
                {isExpanded && (
                  <div className="ml-6 mt-1 space-y-0.5 border-l-2 border-border/30 pl-3">
                    {item.children!.map((child, childIdx) => {
                      const isChildActive = pathname === child.href;
                      return (
                        <Link
                          key={childIdx}
                          href={child.href}
                          onClick={isMobile ? onClose : undefined}
                          className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isChildActive ? "text-primary bg-primary/5" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
                        >
                          <span className="w-4 h-4 flex items-center justify-center">
                            {child.icon}
                          </span>
                          <span className="truncate">{child.label}</span>
                          {isChildActive && (
                            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"></div>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={index}
              href={item.href}
              onClick={isMobile ? onClose : undefined}
              className={`group flex items-center gap-3 px-3 py-3 rounded-xl font-medium transition-all duration-200 relative ${isActive ? "bg-gradient-to-r from-primary/10 to-primary/5 text-primary shadow-sm ring-1 ring-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"} ${isCollapsed ? "justify-center" : ""}`}
              title={isCollapsed ? item.label : ""}
            >
              <span
                className={`transition-transform duration-200 ${isActive ? "scale-105" : "group-hover:scale-110"}`}
              >
                {item.icon}
              </span>
              {!isCollapsed && <span className="truncate">{item.label}</span>}
              {isActive && !isCollapsed && (
                <div className="absolute right-2 w-1.5 h-1.5 rounded-full bg-primary"></div>
              )}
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
              ${isCollapsed ? "justify-center" : ""}
            `}
          >
            <div
              className={`p-1.5 rounded-lg bg-background border border-border group-hover:border-primary/50 transition-colors`}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </div>
            {!isCollapsed && <span>Collapse Sidebar</span>}
          </button>
        )}

        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 ${isCollapsed ? "justify-center" : ""}`}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span>Disconnect</span>}
        </button>

        {!isCollapsed && (
          <div className="pt-3 border-t border-border/50 flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary/20 to-blue-500/20 flex items-center justify-center border border-border">
              <UserCircle className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-foreground truncate">
                {userName}
              </p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <p className="text-xs text-muted-foreground truncate font-medium">
                  {roleLabel}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
