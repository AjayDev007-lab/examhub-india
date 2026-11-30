"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, Command, ArrowRight, Server, ShieldCheck, 
  Users, BookOpen, Briefcase, Globe, Bell, Activity, 
  Database, FileText, Settings, Radio, Plus, AlertCircle, X
} from "lucide-react";

export interface AdminCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction?: (actionId: string) => void;
  organizations?: any[];
  examinations?: any[];
}

interface PaletteItem {
  id: string;
  title: string;
  category: "Navigation" | "Actions" | "Records";
  icon: any;
  shortcut?: string;
  href?: string;
  actionId?: string;
  detail?: string;
}

export default function AdminCommandPalette({
  isOpen,
  onClose,
  onSelectAction,
  organizations = [],
  examinations = [],
}: AdminCommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const baseItems: PaletteItem[] = [
    { id: "nav-dash", title: "Central Operations Dashboard", category: "Navigation", icon: Server, href: "/admin/dashboard", shortcut: "G D" },
    { id: "nav-updates", title: "Daily Updates & Notice Queue", category: "Navigation", icon: Radio, href: "/admin/daily-updates", shortcut: "G U" },
    { id: "nav-jobs", title: "Public Job Notifications", category: "Navigation", icon: Briefcase, href: "/admin/jobs", shortcut: "G J" },
    { id: "nav-health", title: "System Health & Automation Tasks", category: "Navigation", icon: Activity, href: "/admin/system-health", shortcut: "G H" },
    { id: "nav-students", title: "Student Accounts & Activity", category: "Navigation", icon: Users, href: "/admin/students", shortcut: "G S" },
    { id: "nav-exams", title: "Exam Directory & Registry", category: "Navigation", icon: BookOpen, href: "/admin/exam-directory", shortcut: "G E" },
    { id: "nav-portals", title: "Official Gov Portal Directory", category: "Navigation", icon: Globe, href: "/admin/official-websites" },
    { id: "nav-broken", title: "Broken Link & Quality Reports", category: "Navigation", icon: AlertCircle, href: "/admin/maintenance/broken-links" },
    { id: "nav-audit", title: "Tamper-Evident Audit Logs", category: "Navigation", icon: FileText, href: "/admin/audit-logs" },
    { id: "nav-backups", title: "Database Backups & Disaster Recovery", category: "Navigation", icon: Database, href: "/admin/backups" },
    { id: "nav-alerts", title: "Admin Alert Centre", category: "Navigation", icon: Bell, href: "/admin/notifications" },
    { id: "nav-alert-deliveries", title: "Student Alert Delivery Logs", category: "Navigation", icon: Bell, href: "/admin/alert-deliveries" },
    
    // Actions
    { id: "act-new-inst", title: "Register New Institution", category: "Actions", icon: Plus, actionId: "new-institution", detail: "Open institution registration modal" },
    { id: "act-new-exam", title: "Add New Examination", category: "Actions", icon: Plus, actionId: "new-exam", detail: "Create an exam schedule entry" },
    { id: "act-new-portal", title: "Add Government Directory Link", category: "Actions", icon: Plus, actionId: "new-portal", detail: "Index verified official URL" },
    { id: "act-tickets", title: "Review Open Support Tickets", category: "Actions", icon: FileText, actionId: "tab-tickets", detail: "View student inquiry tickets" },
    { id: "act-security", title: "Review Security & Threat Logs", category: "Actions", icon: ShieldCheck, actionId: "tab-security", detail: "Check rate-limits and threats" },
  ];

  // Dynamically include matching records if query has 2+ characters
  const recordItems: PaletteItem[] = query.trim().length >= 2 ? [
    ...organizations
      .filter((o: any) => o.name?.toLowerCase().includes(query.toLowerCase()) || o.code?.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 4)
      .map((o: any) => ({
        id: `org-${o.id}`,
        title: `${o.name} (${o.code})`,
        category: "Records" as const,
        icon: Globe,
        detail: `Institution · Status: ${o.health_status || "UNTESTED"}`,
        actionId: `view-org-${o.id}`,
      })),
    ...examinations
      .filter((e: any) => e.name?.toLowerCase().includes(query.toLowerCase()) || e.code?.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 4)
      .map((e: any) => ({
        id: `exam-${e.id}`,
        title: `${e.name} (${e.code})`,
        category: "Records" as const,
        icon: BookOpen,
        detail: `Exam record · Year: ${e.year || "2026"}`,
        actionId: `view-exam-${e.id}`,
      })),
  ] : [];

  const allItems = [...baseItems, ...recordItems];

  const filteredItems = allItems.filter(item => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.detail && item.detail.toLowerCase().includes(q))
    );
  });

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (filteredItems.length || 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = filteredItems[selectedIndex];
        if (selected) {
          executeItem(selected);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedIndex, filteredItems]);

  const executeItem = (item: PaletteItem) => {
    onClose();
    if (item.href) {
      router.push(item.href);
    } else if (item.actionId && onSelectAction) {
      onSelectAction(item.actionId);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Admin command search palette"
    >
      <div 
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 bg-slate-900/90 gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type a command, page, or search records..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800 rounded border border-slate-700">
            Esc
          </kbd>
          <button 
            onClick={onClose} 
            className="sm:hidden text-slate-400 hover:text-white p-1"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              No matching pages or actions found for "{query}".
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => executeItem(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs transition-colors ${
                    isSelected ? "bg-blue-600 text-white font-medium" : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-blue-500 text-white" : "bg-slate-800 text-slate-400"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 truncate">
                      <p className="font-semibold text-white truncate">{item.title}</p>
                      {item.detail && (
                        <p className={`text-[11px] truncate ${isSelected ? "text-blue-100" : "text-slate-400"}`}>
                          {item.detail}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded ${
                      isSelected ? "bg-blue-700 text-blue-100" : "bg-slate-800 text-slate-400"
                    }`}>
                      {item.category}
                    </span>
                    {item.shortcut && (
                      <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800/80 border border-slate-700 text-slate-300">
                        {item.shortcut}
                      </kbd>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span><strong className="text-slate-300">↑↓</strong> Navigate</span>
            <span><strong className="text-slate-300">↵</strong> Select</span>
            <span><strong className="text-slate-300">Esc</strong> Close</span>
          </div>
          <span className="text-slate-500">Exam Signal IN · Admin Ops</span>
        </div>
      </div>
    </div>
  );
}
