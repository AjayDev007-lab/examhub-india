"use client";

import React, { useEffect } from "react";
import { Keyboard, X, Command } from "lucide-react";

export interface AdminShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminShortcutsModal({ isOpen, onClose }: AdminShortcutsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shortcuts = [
    { group: "Global Search & Actions", items: [
      { key: "Ctrl + K / ⌘K", desc: "Open smart command palette and record search" },
      { key: "?", desc: "Toggle this keyboard shortcuts cheatsheet" },
      { key: "Esc", desc: "Close open modal or command palette" },
    ]},
    { group: "Quick Jump Navigation (Press G then letter)", items: [
      { key: "G D", desc: "Jump to Central Operations Dashboard" },
      { key: "G U", desc: "Jump to Daily Updates Queue" },
      { key: "G J", desc: "Jump to Job Notifications" },
      { key: "G H", desc: "Jump to System Health & Automation" },
      { key: "G S", desc: "Jump to Students & Accounts" },
      { key: "G E", desc: "Jump to Exam Directory" },
    ]},
    { group: "Operations Management", items: [
      { key: "N", desc: "Quick-create new record in current tab" },
      { key: "R", desc: "Reload admin operations dataset" },
    ]}
  ];

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Admin keyboard shortcuts"
    >
      <div 
        className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-6 space-y-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <Keyboard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base">Keyboard Shortcuts</h2>
              <p className="text-xs text-slate-400">Power-user navigation for operations administrators</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close shortcuts modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-1">
          {shortcuts.map((group, idx) => (
            <div key={idx} className="space-y-2">
              <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                {group.group}
              </h3>
              <div className="space-y-1.5">
                {group.items.map((item, itemIdx) => (
                  <div 
                    key={itemIdx}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 text-xs"
                  >
                    <span className="text-slate-300">{item.desc}</span>
                    <kbd className="px-2 py-0.5 rounded font-mono text-[11px] font-semibold bg-slate-800 border border-slate-700 text-white">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
