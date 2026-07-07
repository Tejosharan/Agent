import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AgentCards } from './components/AgentCards';
import { ExecutionGraph } from './components/ExecutionGraph';
import { ToolPanel } from './components/ToolPanel';
import { MemoryPanel } from './components/MemoryPanel';
import { LogsPanel } from './components/LogsPanel';
import { OutputTabs } from './components/OutputTabs';
import { PresetWorkflows } from './components/PresetWorkflows';
import { AGENTS, TOOLS } from './types';
import {
  Compass,
  Telescope,
  Code2,
  PenLine,
  ShieldCheck,
  Globe,
  Terminal,
  FileSearch,
  FilePlus,
  Calculator,
  Webhook,
  Wrench,
  Brain,
  Settings,
  type LucideIcon,
} from 'lucide-react';

const AGENT_ICONS: Record<string, LucideIcon> = {
  Compass, Telescope, Code2, PenLine, ShieldCheck,
};
const TOOL_ICONS: Record<string, LucideIcon> = {
  Globe, Terminal, FileSearch, FilePlus, Calculator, Webhook,
};

export default function App() {
  const { view } = useStore();

  return (
    <div className="app-bg h-screen w-screen flex overflow-hidden text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {view === 'dashboard' && <Dashboard />}
              {view === 'agents' && <AgentsView />}
              {view === 'tools' && <ToolsView />}
              {view === 'memory' && <MemoryView />}
              {view === 'presets' && <PresetWorkflows />}
              {view === 'settings' && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="space-y-5">
      <AgentCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <ExecutionGraph />
        </div>
        <ToolPanel />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 h-[340px]">
          <LogsPanel />
        </div>
        <MemoryPanel />
      </div>

      <div className="h-[420px]">
        <OutputTabs />
      </div>
    </div>
  );
}

function AgentsView() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Agents</h2>
        <p className="text-sm text-white/45 mt-0.5">The five specialized agents that form the swarm.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {AGENTS.map((a) => {
          const Icon = AGENT_ICONS[a.icon];
          return (
            <div key={a.id} className="glass rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div
                  className="grid place-items-center w-12 h-12 rounded-xl"
                  style={{ background: `${a.color}1a`, border: `1px solid ${a.color}33` }}
                >
                  <Icon className="w-6 h-6" style={{ color: a.color }} />
                </div>
                <div>
                  <h3 className="text-base font-semibold">{a.name}</h3>
                  <p className="text-xs text-white/45">{a.role}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-white/40">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: a.color }} />
                <span className="font-mono">id: {a.id}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ToolsView() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Wrench className="w-5 h-5 text-accent-300" /> Tools
        </h2>
        <p className="text-sm text-white/45 mt-0.5">Tools the agents can invoke during execution.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLS.map((t) => {
          const Icon = TOOL_ICONS[t.icon];
          return (
            <div key={t.id} className="glass rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div
                  className="grid place-items-center w-11 h-11 rounded-xl"
                  style={{ background: `${t.color}1a`, border: `1px solid ${t.color}33` }}
                >
                  <Icon className="w-5 h-5" style={{ color: t.color }} />
                </div>
                <div>
                  <h3 className="text-sm font-mono font-semibold">{t.name}</h3>
                  <p className="text-[11px] text-white/40">Callable tool</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MemoryView() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Brain className="w-5 h-5 text-mint-400" /> Memory
        </h2>
        <p className="text-sm text-white/45 mt-0.5">Shared scratchpad across the agent swarm.</p>
      </div>
      <div className="h-[560px]">
        <MemoryPanel />
      </div>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Settings className="w-5 h-5 text-white/60" /> Settings
        </h2>
        <p className="text-sm text-white/45 mt-0.5">Runtime configuration (mock — backend not yet connected).</p>
      </div>
      <div className="glass rounded-2xl p-5 space-y-4">
        {[
          { label: 'Model', value: 'gpt-4o-mini (mock)' },
          { label: 'Max steps', value: '12' },
          { label: 'Temperature', value: '0.2' },
          { label: 'Tool timeout', value: '30s' },
          { label: 'Backend', value: 'Not connected' },
        ].map((s) => (
          <div key={s.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
            <span className="text-sm text-white/60">{s.label}</span>
            <span className="text-sm font-mono text-white/80">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
