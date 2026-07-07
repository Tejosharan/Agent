export type AgentId = 'planner' | 'researcher' | 'coder' | 'writer' | 'critic';

export type AgentStatus = 'idle' | 'queued' | 'running' | 'done' | 'error';

export type ToolId =
  | 'web_search'
  | 'code_exec'
  | 'read_file'
  | 'write_file'
  | 'calculator'
  | 'api_call';

export interface AgentMeta {
  id: AgentId;
  name: string;
  role: string;
  color: string;
  glow: string;
  icon: string;
}

export interface MemoryEntry {
  id: string;
  agentId: AgentId;
  kind: 'thought' | 'plan' | 'fact' | 'note' | 'result';
  text: string;
  ts: number;
}

export interface LogEntry {
  id: string;
  agentId: AgentId | 'system';
  level: 'info' | 'tool' | 'success' | 'warn' | 'error';
  text: string;
  ts: number;
}

export interface ToolActivation {
  tool: ToolId;
  agentId: AgentId;
  status: 'active' | 'done';
  label: string;
  ts: number;
}

export interface OutputBundle {
  summary: string;
  code: string;
  files: { name: string; language: string; content: string }[];
  markdown: string;
  json: string;
  metrics: { label: string; value: number; unit?: string }[];
}

export interface WorkflowStep {
  agent: AgentId;
  action: string;
  tool?: ToolId;
  thought: string;
  log: string;
  memory?: { kind: MemoryEntry['kind']; text: string };
  output?: Partial<OutputBundle>;
  duration: number;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  icon: string;
  steps: WorkflowStep[];
}

export const AGENTS: AgentMeta[] = [
  {
    id: 'planner',
    name: 'Planner',
    role: 'Decomposes the task into an execution plan',
    color: '#3da9ff',
    glow: 'shadow-glow',
    icon: 'Compass',
  },
  {
    id: 'researcher',
    name: 'Researcher',
    role: 'Gathers context via search and file reads',
    color: '#34e6b8',
    glow: 'shadow-glow-mint',
    icon: 'Telescope',
  },
  {
    id: 'coder',
    name: 'Coder',
    role: 'Writes and executes implementation code',
    color: '#ffb020',
    glow: 'shadow-glow-amber',
    icon: 'Code2',
  },
  {
    id: 'writer',
    name: 'Writer',
    role: 'Synthesizes findings into prose',
    color: '#b8e3ff',
    glow: 'shadow-glow',
    icon: 'PenLine',
  },
  {
    id: 'critic',
    name: 'Critic',
    role: 'Reviews outputs and flags issues',
    color: '#ff7a9c',
    glow: 'shadow-glow-rose',
    icon: 'ShieldCheck',
  },
];

export const TOOLS: { id: ToolId; name: string; icon: string; color: string }[] = [
  { id: 'web_search', name: 'web_search', icon: 'Globe', color: '#3da9ff' },
  { id: 'code_exec', name: 'code_exec', icon: 'Terminal', color: '#ffb020' },
  { id: 'read_file', name: 'read_file', icon: 'FileSearch', color: '#34e6b8' },
  { id: 'write_file', name: 'write_file', icon: 'FilePlus', color: '#b8e3ff' },
  { id: 'calculator', name: 'calculator', icon: 'Calculator', color: '#ff7a9c' },
  { id: 'api_call', name: 'api_call', icon: 'Webhook', color: '#a78bfa' },
];
