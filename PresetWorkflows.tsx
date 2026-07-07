import { useMemo } from 'react';
import ReactFlow, { Background, Controls, type Node, type Edge } from 'reactflow';
import { Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import { useStore } from '../store';
import { AGENTS } from '../types';
import type { AgentId } from '../types';

const POS: Record<AgentId, { x: number; y: number }> = {
  planner: { x: 0, y: 120 },
  researcher: { x: 260, y: 0 },
  coder: { x: 260, y: 240 },
  writer: { x: 520, y: 120 },
  critic: { x: 780, y: 120 },
};

function AgentNode({ data }: { data: { label: string; color: string; status: string; progress: number } }) {
  const isRunning = data.status === 'running';
  const isDone = data.status === 'done';
  return (
    <div
      className="relative px-3 py-2.5 rounded-xl min-w-[120px]"
      style={{
        background: isRunning ? `${data.color}18` : 'rgba(19,23,38,0.85)',
        border: `1px solid ${isRunning ? data.color : isDone ? '#34e6b855' : 'rgba(255,255,255,0.08)'}`,
        boxShadow: isRunning ? `0 0 24px ${data.color}44` : undefined,
      }}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-2">
        <span
          className="w-2 h-2 rounded-full"
          style={{
            background: isRunning ? data.color : isDone ? '#34e6b8' : 'rgba(255,255,255,0.2)',
            boxShadow: isRunning ? `0 0 8px ${data.color}` : undefined,
          }}
        />
        <span className="text-xs font-medium text-white">{data.label}</span>
      </div>
      <div className="mt-1.5 h-0.5 rounded-full bg-white/5 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${data.progress}%`, background: data.color }} />
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = { agent: AgentNode };

export function ExecutionGraph() {
  const { agents, activeAgent, isRunning } = useStore();

  const nodes: Node[] = useMemo(
    () =>
      AGENTS.map((a) => {
        const st = agents[a.id];
        return {
          id: a.id,
          type: 'agent',
          position: POS[a.id],
          data: { label: a.name, color: a.color, status: st.status, progress: st.progress },
          draggable: false,
        };
      }),
    [agents],
  );

  const edges: Edge[] = useMemo(() => {
    const base: [AgentId, AgentId][] = [
      ['planner', 'researcher'],
      ['planner', 'coder'],
      ['researcher', 'writer'],
      ['coder', 'writer'],
      ['writer', 'critic'],
      ['critic', 'writer'],
    ];
    return base.map(([s, t]) => {
      const sActive = agents[s].status === 'running' || agents[s].status === 'done';
      const tActive = agents[t].status === 'running' || agents[t].status === 'done';
      const animated = isRunning && sActive && (tActive || activeAgent === s);
      return {
        id: `${s}-${t}`,
        source: s,
        target: t,
        animated,
        style: { stroke: animated ? aColor(s) : 'rgba(255,255,255,0.12)', strokeDasharray: animated ? '5 4' : undefined },
      };
    });
  }, [agents, activeAgent, isRunning]);

  return (
    <div className="glass rounded-2xl h-[320px] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-400 animate-pulseGlow" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white/70">Live Execution Graph</h3>
        </div>
        <span className="text-[10px] text-white/35">{isRunning ? 'traversing…' : 'idle'}</span>
      </div>
      <div className="h-[calc(100%-44px)]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          zoomOnScroll={false}
          panOnDrag={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="rgba(255,255,255,0.04)" gap={28} size={1} />
          <Controls showInteractive={false} className="!bg-ink-800 !border-white/10" />
        </ReactFlow>
      </div>
    </div>
  );
}

function aColor(id: AgentId): string {
  return AGENTS.find((a) => a.id === id)?.color ?? '#3da9ff';
}
