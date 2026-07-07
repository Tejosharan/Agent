import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { useStore } from '../store';
import { AGENTS } from '../types';
import type { LogEntry } from '../types';

const LEVEL_COLOR: Record<LogEntry['level'], string> = {
  info: 'text-white/60',
  tool: 'text-accent-300',
  success: 'text-mint-400',
  warn: 'text-amber-400',
  error: 'text-rose-400',
};

const AGENT_COLOR: Record<string, string> = Object.fromEntries(AGENTS.map((a) => [a.id, a.color]));

export function LogsPanel() {
  const { logs, isRunning } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass rounded-2xl flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-accent-300" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70">Execution Logs</h3>
        </div>
        <span className="text-[10px] text-white/40">
          {isRunning ? (
            <span className="caret text-mint-400">streaming</span>
          ) : (
            `${logs.length} lines`
          )}
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed">
        <AnimatePresence initial={false}>
          {logs.length === 0 && (
            <div className="text-white/25 py-6 text-center">Logs will stream here when a workflow runs.</div>
          )}
          {logs.map((l) => {
            const color = l.agentId === 'system' ? '#7cc8ff' : AGENT_COLOR[l.agentId];
            const time = new Date(l.ts).toLocaleTimeString('en-US', { hour12: false });
            return (
              <motion.div
                key={l.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="log-in flex gap-2 py-0.5"
              >
                <span className="text-white/25 shrink-0">{time}</span>
                <span className="shrink-0 font-semibold" style={{ color }}>
                  {l.agentId === 'system' ? 'system' : l.agentId}
                </span>
                <span className={LEVEL_COLOR[l.level]}>{l.text}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
