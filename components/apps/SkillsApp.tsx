'use client';

import React, { useState, useEffect } from 'react';
import {
  Puzzle,
  Search,
  Play,
  Plus,
  Copy,
  Check,
  Shield,
  Terminal as TerminalIcon,
  Power,
  Download,
} from 'lucide-react';
import {
  DEFAULT_SKILLS,
  SynapseSkill,
  SkillCategory,
  formatSkillAsMarkdown,
} from '@/lib/skills';

const STORAGE_KEY = 'synapse-skills-registry-v1';

export default function SkillsApp() {
  const [skills, setSkills] = useState<SynapseSkill[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved);
      } catch {
        // Fallback to defaults
      }
    }
    return DEFAULT_SKILLS;
  });

  const [selectedId, setSelectedId] = useState<string>(DEFAULT_SKILLS[0].id);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | SkillCategory>('All');
  const [copied, setCopied] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCommand, setNewCommand] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPrompt, setNewPrompt] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
    } catch {
      // Ignore storage quota errors
    }
  }, [skills]);

  const filteredSkills = skills.filter((s) => {
    const matchesCategory = category === 'All' || s.category === category;
    const q = search.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.command.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const selectedSkill =
    skills.find((s) => s.id === selectedId) || filteredSkills[0] || skills[0];

  const toggleSkill = (id: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const handleRunSkill = (skill: SynapseSkill) => {
    window.dispatchEvent(
      new CustomEvent('open-app', {
        detail: {
          appId: 'aibrain',
          params: { initialPrompt: skill.promptTemplate, skillName: skill.name },
        },
      })
    );
  };

  const handleCopyMarkdown = async (skill: SynapseSkill) => {
    try {
      await navigator.clipboard.writeText(formatSkillAsMarkdown(skill));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleExportMarkdown = (skill: SynapseSkill) => {
    const blob = new Blob([formatSkillAsMarkdown(skill)], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${skill.id}-SKILL.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrompt.trim()) return;
    const id = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const created: SynapseSkill = {
      id: id || `custom-${Date.now()}`,
      name: newName.trim(),
      version: '1.0.0',
      category: 'Custom',
      description: newDescription.trim() || 'Custom user-defined Synapse skill.',
      command: newCommand.trim().startsWith('/')
        ? newCommand.trim()
        : `/${newCommand.trim() || id || 'custom'}`,
      permissions: ['assistant:invoke'],
      promptTemplate: newPrompt.trim(),
      enabled: true,
      author: 'Workspace Admin',
    };
    setSkills((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setShowCreate(false);
    setNewName('');
    setNewCommand('');
    setNewDescription('');
    setNewPrompt('');
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950/60 text-zinc-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <Puzzle className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">
              Synapse Skills Studio
            </h1>
            <p className="text-xs text-zinc-400">
              {skills.filter((s) => s.enabled).length} of {skills.length} modular agent skills active
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold text-xs transition-colors min-h-[40px]"
        >
          <Plus className="w-4 h-4" />
          {showCreate ? 'Cancel' : 'New Skill'}
        </button>
      </div>

      {/* Create Skill Drawer */}
      {showCreate && (
        <form
          onSubmit={handleCreateSkill}
          className="p-4 sm:p-6 border-b border-white/10 bg-white/[0.03] grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Skill name (e.g. Board Deck Summary)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white placeholder-zinc-500"
          />
          <input
            type="text"
            placeholder="Slash command (e.g. /board-deck)"
            value={newCommand}
            onChange={(e) => setNewCommand(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white placeholder-zinc-500 font-mono"
          />
          <input
            type="text"
            placeholder="Short description"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white placeholder-zinc-500"
          />
          <textarea
            required
            rows={2}
            placeholder="Prompt template / instructions for the AI agent..."
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
            className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white placeholder-zinc-500"
          />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-colors min-h-[40px]"
            >
              Save Skill
            </button>
          </div>
        </form>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left List */}
        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-white/10 flex flex-col overflow-hidden max-h-[42%] md:max-h-full">
          <div className="p-3 space-y-2.5 border-b border-white/10">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter skills or /commands..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-zinc-500"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['All', 'Finance', 'Operations', 'Research', 'Custom'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                      category === cat
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-white/5 text-zinc-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar">
            {filteredSkills.map((skill) => {
              const active = selectedSkill?.id === skill.id;
              return (
                <button
                  key={skill.id}
                  onClick={() => setSelectedId(skill.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    active
                      ? 'bg-white/10 border-cyan-500/40'
                      : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {skill.name}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        skill.enabled ? 'bg-emerald-400' : 'bg-zinc-600'
                      }`}
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[11px] font-mono text-cyan-400">
                      {skill.command}
                    </span>
                    <span className="text-[11px] text-zinc-500">•</span>
                    <span className="text-[11px] text-zinc-400">{skill.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail */}
        {selectedSkill && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 custom-scrollbar">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl font-bold text-white">{selectedSkill.name}</h2>
                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-mono text-zinc-300">
                    v{selectedSkill.version}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-[11px] font-mono text-cyan-300">
                    {selectedSkill.command}
                  </span>
                </div>
                <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                  {selectedSkill.description}
                </p>
              </div>

              <button
                onClick={() => toggleSkill(selectedSkill.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors shrink-0 min-h-[40px] ${
                  selectedSkill.enabled
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-white/5 border-white/15 text-zinc-400'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {selectedSkill.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            {/* Permissions */}
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                <Shield className="w-4 h-4 text-emerald-400" />
                Declared Scopes
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedSkill.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-xs font-mono text-zinc-300"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </div>

            {/* Prompt Template */}
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                <TerminalIcon className="w-4 h-4 text-cyan-400" />
                Instruction Template
              </div>
              <p className="text-xs sm:text-sm font-mono text-zinc-300 bg-black/40 p-3.5 rounded-xl border border-white/10 leading-relaxed">
                {selectedSkill.promptTemplate}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => handleRunSkill(selectedSkill)}
                disabled={!selectedSkill.enabled}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-zinc-950 font-semibold text-xs transition-colors min-h-[44px]"
              >
                <Play className="w-4 h-4" />
                Run Skill in Velyra
              </button>
              <button
                onClick={() => handleCopyMarkdown(selectedSkill)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs transition-colors min-h-[44px]"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied SKILL.md' : 'Copy SKILL.md'}
              </button>
              <button
                onClick={() => handleExportMarkdown(selectedSkill)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs transition-colors min-h-[44px]"
              >
                <Download className="w-4 h-4" />
                Export .md
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
