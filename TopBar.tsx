import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Code2,
  FolderOpen,
  FileCode,
  Braces,
  BarChart3,
  Copy,
  Check,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useStore } from '../store';
import type { OutputBundle } from '../types';

type Tab = 'summary' | 'code' | 'files' | 'markdown' | 'json' | 'metrics';

const TABS: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'files', label: 'Files', icon: FolderOpen },
  { id: 'markdown', label: 'Markdown', icon: FileCode },
  { id: 'json', label: 'JSON', icon: Braces },
  { id: 'metrics', label: 'Metrics', icon: BarChart3 },
];

export function OutputTabs() {
  const { output } = useStore();
  const [tab, setTab] = useState<Tab>('summary');
  const [copied, setCopied] = useState(false);

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const hasContent = (t: Tab) => {
    switch (t) {
      case 'summary': return !!output.summary;
      case 'code': return !!output.code;
      case 'files': return output.files.length > 0;
      case 'markdown': return !!output.markdown;
      case 'json': return !!output.json;
      case 'metrics': return output.metrics.length > 0;
    }
  };

  return (
    <div className="glass rounded-2xl flex flex-col h-full overflow-hidden">
      {/* tabs */}
      <div className="flex items-center border-b border-white/5 px-2 overflow-x-auto">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          const has = hasContent(t.id);
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex items-center gap-1.5 px-3.5 py-3 text-xs font-medium transition-colors whitespace-nowrap ${
                active ? 'text-white' : 'text-white/45 hover:text-white/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
              {has && <span className="w-1 h-1 rounded-full bg-mint-400" />}
              {active && (
                <motion.span
                  layoutId="output-tab"
                  className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-gradient-to-r from-accent-400 to-mint-400"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* content */}
      <div className="flex-1 min-h-0 overflow-auto p-4 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="h-full"
          >
            <TabContent tab={tab} output={output} onCopy={copy} copied={copied} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function TabContent({
  tab,
  output,
  onCopy,
  copied,
}: {
  tab: Tab;
  output: OutputBundle;
  onCopy: (t: string) => void;
  copied: boolean;
}) {
  if (tab === 'summary') {
    return (
      <EmptyOr has={!!output.summary}>
        <div className="prose prose-invert max-w-none">
          <p className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap">{output.summary}</p>
        </div>
      </EmptyOr>
    );
  }

  if (tab === 'code') {
    return (
      <EmptyOr has={!!output.code}>
        <CodeBlock code={output.code} onCopy={onCopy} copied={copied} />
      </EmptyOr>
    );
  }

  if (tab === 'files') {
    return (
      <EmptyOr has={output.files.length > 0}>
        <div className="space-y-3">
          {output.files.map((f, i) => (
            <div key={i} className="rounded-xl border border-white/8 overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-white/[0.03] border-b border-white/5">
                <FileCode className="w-3.5 h-3.5 text-accent-300" />
                <span className="text-xs font-mono text-white/70">{f.name}</span>
                <span className="text-[10px] text-white/30 ml-auto">{f.language}</span>
              </div>
              <pre className="p-3 text-[11px] font-mono text-white/75 overflow-x-auto">{f.content}</pre>
            </div>
          ))}
        </div>
      </EmptyOr>
    );
  }

  if (tab === 'markdown') {
    return (
      <EmptyOr has={!!output.markdown}>
        <CodeBlock code={output.markdown} onCopy={onCopy} copied={copied} />
      </EmptyOr>
    );
  }

  if (tab === 'json') {
    return (
      <EmptyOr has={!!output.json}>
        <CodeBlock code={output.json} onCopy={onCopy} copied={copied} />
      </EmptyOr>
    );
  }

  // metrics
  return (
    <EmptyOr has={output.metrics.length > 0}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
        <div className="space-y-2">
          {output.metrics.map((m, i) => (
            <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
              <span className="text-xs text-white/60 w-24">{m.label}</span>
              <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${m.unit === '%' ? m.value : Math.min(100, (m.value / 10) * 100)}%` }}
                  transition={{ delay: i * 0.08, type: 'spring', stiffness: 120 }}
                  className="h-full rounded-full bg-gradient-to-r from-accent-400 to-mint-400"
                />
              </div>
              <span className="text-xs font-mono text-white/80 w-16 text-right">
                {m.value}
                {m.unit ?? ''}
              </span>
            </div>
          ))}
        </div>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={output.metrics.map((m) => ({ name: m.label, value: m.unit === '%' ? m.value : m.value }))}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
              <Radar dataKey="value" stroke="#3da9ff" fill="#3da9ff" fillOpacity={0.25} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(10,12,20,0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </EmptyOr>
  );
}

function EmptyOr({ has, children }: { has: boolean; children: React.ReactNode }) {
  if (!has) {
    return <div className="text-white/25 text-sm py-12 text-center">No output for this tab yet. Run a workflow.</div>;
  }
  return <>{children}</>;
}

function CodeBlock({ code, onCopy, copied }: { code: string; onCopy: (t: string) => void; copied: boolean }) {
  return (
    <div className="relative h-full">
      <button
        onClick={() => onCopy(code)}
        className="absolute top-0 right-0 flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] text-white/60 hover:text-white hover:border-accent-400/40 transition-colors z-10"
      >
        {copied ? <Check className="w-3 h-3 text-mint-400" /> : <Copy className="w-3 h-3" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="text-[11px] font-mono text-white/80 leading-relaxed whitespace-pre-wrap break-words pr-16">
        {code}
      </pre>
    </div>
  );
}
