import { create } from 'zustand';
import type {
  AgentId,
  AgentStatus,
  LogEntry,
  MemoryEntry,
  OutputBundle,
  ToolActivation,
  ToolId,
  Workflow,
  WorkflowStep,
} from './types';
import { AGENTS } from './types';
import { WORKFLOWS } from './workflows';

export type ViewId = 'dashboard' | 'agents' | 'tools' | 'memory' | 'presets' | 'settings';

interface AgentState {
  status: AgentStatus;
  progress: number;
  currentAction: string;
}

interface StoreState {
  view: ViewId;
  sidebarOpen: boolean;
  task: string;
  selectedWorkflowId: string;
  isRunning: boolean;
  currentStep: number;
  totalSteps: number;
  activeAgent: AgentId | null;
  agents: Record<AgentId, AgentState>;
  logs: LogEntry[];
  memory: MemoryEntry[];
  tools: ToolActivation[];
  output: OutputBundle;
  runTimer: ReturnType<typeof setTimeout> | null;

  setView: (v: ViewId) => void;
  toggleSidebar: () => void;
  setTask: (t: string) => void;
  selectWorkflow: (id: string) => void;
  resetAgents: () => void;
  run: (task?: string) => void;
  stop: () => void;
  clearOutput: () => void;
}

const emptyOutput: OutputBundle = {
  summary: '',
  code: '',
  files: [],
  markdown: '',
  json: '',
  metrics: [],
};

function freshAgents(): Record<AgentId, AgentState> {
  const out = {} as Record<AgentId, AgentState>;
  for (const a of AGENTS) {
    out[a.id] = { status: 'idle', progress: 0, currentAction: '' };
  }
  return out;
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const useStore = create<StoreState>((set, get) => ({
  view: 'dashboard',
  sidebarOpen: true,
  task: '',
  selectedWorkflowId: WORKFLOWS[0].id,
  isRunning: false,
  currentStep: 0,
  totalSteps: 0,
  activeAgent: null,
  agents: freshAgents(),
  logs: [],
  memory: [],
  tools: [],
  output: { ...emptyOutput },
  runTimer: null,

  setView: (v) => set({ view: v }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setTask: (t) => set({ task: t }),
  selectWorkflow: (id) => set({ selectedWorkflowId: id }),

  resetAgents: () => set({ agents: freshAgents() }),

  clearOutput: () => set({ output: { ...emptyOutput }, logs: [], memory: [], tools: [] }),

  stop: () => {
    const { runTimer } = get();
    if (runTimer) clearTimeout(runTimer);
    set({ isRunning: false, runTimer: null, activeAgent: null });
    const agents = get().agents;
    const next = { ...agents };
    for (const id of Object.keys(next) as AgentId[]) {
      if (next[id].status === 'running') next[id] = { ...next[id], status: 'idle', progress: 0, currentAction: '' };
    }
    set({ agents: next });
  },

  run: (taskOverride) => {
    const state = get();
    if (state.isRunning) return;
    const workflow: Workflow = WORKFLOWS.find((w) => w.id === state.selectedWorkflowId) ?? WORKFLOWS[0];
    const task = (taskOverride ?? state.task).trim() || `Run ${workflow.name}`;

    // reset
    const agents = freshAgents();
    const startLog: LogEntry = {
      id: uid(),
      agentId: 'system',
      level: 'info',
      text: `Workflow "${workflow.name}" started — task: ${task}`,
      ts: Date.now(),
    };
    set({
      isRunning: true,
      currentStep: 0,
      totalSteps: workflow.steps.length,
      activeAgent: null,
      agents,
      logs: [startLog],
      memory: [],
      tools: [],
      output: { ...emptyOutput },
      runTimer: null,
    });

    const steps = workflow.steps;
    let i = 0;

    const runStep = (step: WorkflowStep, index: number) => {
      // mark agent running
      set((s) => ({
        currentStep: index + 1,
        activeAgent: step.agent,
        agents: {
          ...s.agents,
          [step.agent]: { status: 'running', progress: 0, currentAction: step.action },
        },
        logs: [
          ...s.logs,
          { id: uid(), agentId: step.agent, level: 'info', text: `[${step.agent}] ${step.action}`, ts: Date.now() },
        ],
      }));

      // tool activation
      if (step.tool) {
        const toolAct: ToolActivation = {
          tool: step.tool as ToolId,
          agentId: step.agent,
          status: 'active',
          label: step.action,
          ts: Date.now(),
        };
        set((s) => ({ tools: [...s.tools, toolAct] }));
        set((s) => ({
          logs: [
            ...s.logs,
            { id: uid(), agentId: step.agent, level: 'tool', text: `→ tool: ${step.tool}`, ts: Date.now() },
          ],
        }));
      }

      // animate progress
      const duration = step.duration;
      const ticks = 24;
      let tick = 0;
      const interval = setInterval(() => {
        tick += 1;
        const p = Math.min(100, (tick / ticks) * 100);
        set((s) => ({
          agents: { ...s.agents, [step.agent]: { ...s.agents[step.agent], progress: p } },
        }));
        if (tick >= ticks) clearInterval(interval);
      }, duration / ticks);

      // at ~60%, push thought + memory
      const memTimer = setTimeout(() => {
        if (step.memory) {
          set((s) => ({
            memory: [
              ...s.memory,
              { id: uid(), agentId: step.agent, kind: step.memory!.kind, text: step.memory!.text, ts: Date.now() },
            ],
            logs: [
              ...s.logs,
              { id: uid(), agentId: step.agent, level: 'info', text: `thought: ${step.thought}`, ts: Date.now() },
            ],
          }));
        }
      }, duration * 0.55);

      // at end, mark done + push log + output
      const endTimer = setTimeout(() => {
        clearTimeout(memTimer);
        set((s) => ({
          agents: {
            ...s.agents,
            [step.agent]: { status: 'done', progress: 100, currentAction: step.action },
          },
          tools: s.tools.map((t) =>
            t.agentId === step.agent && t.status === 'active' ? { ...t, status: 'done' } : t,
          ),
          logs: [
            ...s.logs,
            { id: uid(), agentId: step.agent, level: 'success', text: step.log, ts: Date.now() },
          ],
        }));

        if (step.output) {
          set((s) => ({
            output: {
              summary: step.output!.summary ?? s.output.summary,
              code: step.output!.code ?? s.output.code,
              files: step.output!.files ? [...s.output.files, ...step.output!.files] : s.output.files,
              markdown: step.output!.markdown ?? s.output.markdown,
              json: step.output!.json ?? s.output.json,
              metrics: step.output!.metrics ? [...s.output.metrics, ...step.output!.metrics] : s.output.metrics,
            },
          }));
        }

        i += 1;
        if (i < steps.length) {
          const nextTimer = setTimeout(() => runStep(steps[i], i), 220);
          set({ runTimer: nextTimer });
        } else {
          // finalize
          set((s) => ({
            isRunning: false,
            activeAgent: null,
            logs: [
              ...s.logs,
              { id: uid(), agentId: 'system', level: 'success', text: 'Workflow complete.', ts: Date.now() },
            ],
          }));
          // build JSON view from final state
          const st = get();
          const jsonView = JSON.stringify(
            {
              task,
              workflow: workflow.id,
              steps: steps.map((s2) => ({ agent: s2.agent, action: s2.action, tool: s2.tool })),
              memory: st.memory,
              metrics: st.output.metrics,
            },
            null,
            2,
          );
          set((s2) => ({ output: { ...s2.output, json: jsonView } }));
        }
      }, duration);
      set({ runTimer: endTimer });
    };

    // small delay before first step
    const startTimer = setTimeout(() => runStep(steps[0], 0), 300);
    set({ runTimer: startTimer });
  },
}));
