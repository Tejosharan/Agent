import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Telescope, Code2, PenLine, ShieldCheck, type LucideIcon } from 'lucide-react';
import { useStore } from '../store';
import { AGENTS } from '../types';
import type { AgentId } from '../types';

const ICONS: Record<string, LucideIcon> = {
  Compass,
  Telescope,
  Code2,
  PenLine,
  ShieldCheck,
};

const STATUS_LABEL: Record<string, string> = {
  idle: 'Idle',
  queued: 'Queued',
  running: 'Running',
  done: 'Complete',
  error: 'Error',
};

export function AgentCards() {
  const { agents, activeAgent } = useStore();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {AGENTS.map((meta, i) => {
        const state = agents[meta.id];
        const isActive = activeAgent === meta.id;
        const Icon = ICONS[meta.icon];
        const ringColor =
          state.status === 'running'
            ? 'border-transparent'
            : state.status === 'done'
            ? 'border-mint-400/30'
            : 'border-white/8';

        return (
          <motion.div
            key={meta.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, type: 'spring', stiffness: 200, damping: 22 }}
            whileHover={{ y: -3 }}
            className={`relative glass rounded-2xl p-4 overflow-hidden transition-colors ${ringColor}`}
            style={{
              boxShadow: isActive ? `0 0 0 1px ${meta.color}55, 0 10px 40px ${meta.color}22` : undefined,
            }}
          >
            {/* glow backdrop when active */}
            {isActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl"
                style={{ background: meta.color, opacity: 0.18 }}
              />
            )}

            <div className="relative flex items-start justify-between">
              <div
                className="grid place-items-center w-10 h-10 rounded-xl"
                style={{ background: `${meta.color}1a`, border: `1px solid ${meta.color}33` }}
              >
                <Icon className="w-5 h-5" style={{ color: meta.color }} strokeWidth={2} />
              </div>
              <StatusDot status={state.status} color={meta.color} />
            </div>

            <div className="relative mt-3">
              <div className="text-sm font-semibold text-white">{meta.name}</div>
              <div className="text-[11px] text-white/45 leading-snug mt-0.5 min-h-[28px]">{meta.role}</div>
            </div>

            {/* current action */}
            <div className="relative mt-3 h-5">
              <AnimatePresence mode="wait">
                {state.currentAction ? (
                  <motion.div
                    key={state.currentAction}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-[11px] text-white/60 truncate"
                  >
                    {state.currentAction}
                  </motion.div>
                ) : (
                  <div className="text-[11px] text-white/25">{STATUS_LABEL[state.status]}</div>
                )}
              </AnimatePresence>
            </div>

            {/* progress bar */}
            <div className="relative mt-2 h-1 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                animate={{ width: `${state.progress}%` }}
                transition={{ ease: 'linear' }}
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: meta.color }}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function StatusDot({ status, color }: { status: string; color: string }) {
  if (status === 'running') {
    return (
      <span className="relative flex w-2.5 h-2.5">
        <span className="absolute inset-0 rounded-full animate-ping" style={{ background: color, opacity: 0.5 }} />
        <span className="relative w-2.5 h-2.5 rounded-full" style={{ background: color }} />
      </span>
    );
  }
  if (status === 'done') {
    return <span className="w-2.5 h-2.5 rounded-full bg-mint-400 shadow-glow-mint" />;
  }
  return <span className="w-2.5 h-2.5 rounded-full bg-white/15" />;
}

export type { AgentId };
