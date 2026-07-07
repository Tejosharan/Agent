import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Lightbulb, ListTree, Database, StickyNote, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';
import { AGENTS } from '../types';
import type { MemoryEntry } from '../types';

const KIND_META: Record<MemoryEntry['kind'], { icon: typeof Lightbulb; color: string; label: string }> = {
  thought: { icon: Lightbulb, color: '#3da9ff', label: 'thought' },
  plan: { icon: ListTree, color: '#ffb020', label: 'plan' },
  fact: { icon: Database, color: '#34e6b8', label: 'fact' },
  note: { icon: StickyNote, color: '#ff7a9c', label: 'note' },
  result: { icon: CheckCircle2, color: '#b8e3ff', label: 'result' },
};

export function MemoryPanel() {
  const { memory, isRunning } = useStore();

  return (
    <div className="glass rounded-2xl p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Brain className="w-3.5 h-3.5 text-mint-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70">Memory / Scratchpad</h3>
        </div>
        <span className="text-[10px] text-white/40">{memory.length} entries</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
        <AnimatePresence initial={false}>
          {memory.length === 0 && (
            <div className="text-[11px] text-white/25 py-6 text-center">
              {isRunning ? 'Agents will write thoughts here…' : 'No memory entries yet.'}
            </div>
          )}
          {memory.map((m) => {
            const meta = KIND_META[m.kind];
            const Icon = meta.icon;
            const agent = AGENTS.find((a) => a.id === m.agentId);
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="rounded-lg p-2.5 bg-white/[0.03] border border-white/5"
                style={{ borderLeft: `2px solid ${meta.color}` }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <Icon className="w-3 h-3" style={{ color: meta.color }} />
                  <span
                    className="text-[9px] uppercase tracking-wider font-semibold"
                    style={{ color: meta.color }}
                  >
                    {meta.label}
                  </span>
                  <span className="text-[9px] text-white/30 ml-auto">{agent?.name}</span>
                </div>
                <div className="text-[11px] text-white/70 leading-snug">{m.text}</div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
