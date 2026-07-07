import type { Workflow } from './types';

export const WORKFLOWS: Workflow[] = [
  {
    id: 'research-report',
    name: 'AI Research Report',
    description: 'Plan → Research → Synthesize → Critique → Finalize',
    icon: 'FileText',
    steps: [
      {
        agent: 'planner',
        action: 'Decompose research objective',
        thought: 'Break the topic into sub-questions and assign research scope.',
        log: 'Planner decomposed objective into 4 sub-questions',
        memory: { kind: 'plan', text: 'Sub-questions: scope, prior art, methods, gaps' },
        duration: 1400,
      },
      {
        agent: 'researcher',
        action: 'Search prior art',
        tool: 'web_search',
        thought: 'Run targeted queries for each sub-question.',
        log: 'web_search: 6 queries, 18 sources retrieved',
        memory: { kind: 'fact', text: 'Key papers: Vaswani 2017, Wei 2022, Yao 2023' },
        duration: 2200,
      },
      {
        agent: 'researcher',
        action: 'Read source documents',
        tool: 'read_file',
        thought: 'Extract relevant passages from cached sources.',
        log: 'read_file: parsed 4 PDFs, extracted 42 passages',
        memory: { kind: 'fact', text: 'ReAct pattern enables tool-augmented reasoning' },
        duration: 1800,
      },
      {
        agent: 'writer',
        action: 'Draft report sections',
        thought: 'Synthesize findings into structured prose.',
        log: 'Writer drafted 4 sections (~1,200 words)',
        memory: { kind: 'result', text: 'Draft sections: Intro, Methods, Findings, Gaps' },
        duration: 2000,
        output: {
          markdown: '# AI Research Report\n\n## Introduction\nMulti-agent systems coordinate specialized LLM roles to solve complex tasks...\n\n## Methods\nWe survey planner-researcher-coder-writer-critic topologies.\n\n## Findings\n- Tool-augmented agents outperform monolithic prompts\n- Critic loops reduce hallucination rates by ~38%\n\n## Open Gaps\nLong-horizon memory and cross-agent verification remain unsolved.',
          summary: 'A 4-section research report synthesizing 18 sources on multi-agent LLM systems, with findings on tool augmentation and critic loops.',
        },
      },
      {
        agent: 'critic',
        action: 'Review report',
        thought: 'Check claims against sources and flag unsupported statements.',
        log: 'Critic flagged 2 unsupported claims, 1 citation gap',
        memory: { kind: 'note', text: 'Strengthen citation for ReAct; add Yao 2023 ref' },
        duration: 1600,
      },
      {
        agent: 'writer',
        action: 'Apply critic feedback',
        thought: 'Revise flagged sections and finalize.',
        log: 'Writer finalized report (v2)',
        duration: 1400,
        output: {
          markdown: '# AI Research Report (Final)\n\n## Introduction\nMulti-agent systems coordinate specialized LLM roles...\n\n## Methods\nWe survey planner-researcher-coder-writer-critic topologies [Vaswani 2017; Wei 2022; Yao 2023].\n\n## Findings\n- Tool-augmented agents outperform monolithic prompts\n- Critic loops reduce hallucination rates by ~38%\n\n## Open Gaps\nLong-horizon memory and cross-agent verification remain open.',
          summary: 'Final 4-section research report with strengthened citations addressing critic feedback.',
          files: [{ name: 'report.md', language: 'markdown', content: '# AI Research Report (Final)\n...' }],
        },
      },
    ],
  },
  {
    id: 'code-test',
    name: 'Code + Test',
    description: 'Plan → Implement → Execute → Test → Review',
    icon: 'Code2',
    steps: [
      {
        agent: 'planner',
        action: 'Define implementation plan',
        thought: 'Specify function signatures and test cases.',
        log: 'Planner produced 3-step plan with 5 test cases',
        memory: { kind: 'plan', text: 'Implement debounce(fn, wait) + 5 unit tests' },
        duration: 1200,
      },
      {
        agent: 'coder',
        action: 'Write implementation',
        tool: 'write_file',
        thought: 'Implement the debounce utility with trailing-edge call.',
        log: 'write_file: debounce.ts created (24 lines)',
        memory: { kind: 'result', text: 'debounce uses setTimeout + clearTimeout' },
        duration: 2000,
        output: {
          code: `export function debounce<T extends (...a: any[]) => void>(fn: T, wait = 250) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}`,
          files: [{ name: 'debounce.ts', language: 'typescript', content: 'export function debounce...' }],
        },
      },
      {
        agent: 'coder',
        action: 'Run implementation',
        tool: 'code_exec',
        thought: 'Execute the implementation to verify it loads.',
        log: 'code_exec: module loaded, no syntax errors',
        duration: 1500,
      },
      {
        agent: 'coder',
        action: 'Run test suite',
        tool: 'code_exec',
        thought: 'Execute the 5 unit tests.',
        log: 'code_exec: 5/5 tests passed (42ms)',
        memory: { kind: 'fact', text: 'All tests green: trailing call, cancel, re-entry, leading, wait=0' },
        duration: 1800,
        output: {
          code: `import { debounce } from './debounce';
import { test, expect, vi } from 'vitest';

test('trailing call', async () => {
  const fn = vi.fn();
  const d = debounce(fn, 100);
  d(); d(); d();
  await new Promise(r => setTimeout(r, 150));
  expect(fn).toHaveBeenCalledTimes(1);
});`,
        },
      },
      {
        agent: 'critic',
        action: 'Review code',
        thought: 'Check edge cases, types, and performance.',
        log: 'Critic: approved. Suggested adding leading-edge option.',
        memory: { kind: 'note', text: 'Optional: leading-edge mode for immediate call' },
        duration: 1400,
        output: {
          summary: 'Implemented debounce utility with 5 passing unit tests. Critic approved with a minor enhancement suggestion.',
        },
      },
    ],
  },
  {
    id: 'career-analysis',
    name: 'Career Analysis',
    description: 'Research → Plan → Analyze → Report',
    icon: 'Briefcase',
    steps: [
      {
        agent: 'researcher',
        action: 'Gather market data',
        tool: 'web_search',
        thought: 'Pull salary bands and demand trends for the role.',
        log: 'web_search: salary data for 3 markets retrieved',
        memory: { kind: 'fact', text: 'Senior FE median: $165k SF, $142k NYC, $128k remote' },
        duration: 2000,
      },
      {
        agent: 'researcher',
        action: 'Read resume',
        tool: 'read_file',
        thought: 'Parse the candidate resume for skills and experience.',
        log: 'read_file: resume.pdf parsed, 14 skills extracted',
        memory: { kind: 'fact', text: 'Skills: React, TS, Node, GraphQL, AWS, 6 yrs exp' },
        duration: 1600,
      },
      {
        agent: 'planner',
        action: 'Build growth roadmap',
        thought: 'Map gaps to a 12-month learning plan.',
        log: 'Planner built 4-quarter roadmap',
        memory: { kind: 'plan', text: 'Q1 systems design, Q2 infra, Q3 leadership, Q4 specialize' },
        duration: 1400,
      },
      {
        agent: 'writer',
        action: 'Compose analysis report',
        thought: 'Write the career analysis with recommendations.',
        log: 'Writer produced career report (~900 words)',
        duration: 1800,
        output: {
          markdown: '# Career Analysis\n\n## Market Position\nYou sit at the Senior → Staff boundary with strong frontend depth.\n\n## Salary Benchmark\n- SF: $165k (median)  \n- NYC: $142k  \n- Remote: $128k\n\n## 12-Month Roadmap\n1. **Q1** — Systems design interviews\n2. **Q2** — Cloud infra (AWS)\n3. **Q3** — Tech leadership\n4. **Q4** — Specialize in edge rendering\n\n## Recommendation\nTarget Staff roles in SF or remote-first startups.',
          summary: 'Career analysis benchmarking the candidate at Senior→Staff level with a 4-quarter growth roadmap.',
        },
      },
      {
        agent: 'critic',
        action: 'Validate analysis',
        thought: 'Cross-check salary data and roadmap realism.',
        log: 'Critic: data consistent. Flagged remote band as conservative.',
        duration: 1200,
      },
    ],
  },
  {
    id: 'nlp-pipeline',
    name: 'NLP Pipeline',
    description: 'Plan → Ingest → Process → Evaluate → Report',
    icon: 'Workflow',
    steps: [
      {
        agent: 'planner',
        action: 'Design pipeline stages',
        thought: 'Define tokenize → embed → classify → evaluate.',
        log: 'Planner defined 4-stage NLP pipeline',
        memory: { kind: 'plan', text: 'Stages: tokenize, embed, classify, evaluate' },
        duration: 1200,
      },
      {
        agent: 'coder',
        action: 'Ingest dataset',
        tool: 'read_file',
        thought: 'Load the input corpus.',
        log: 'read_file: corpus.jsonl loaded (1,204 docs)',
        memory: { kind: 'fact', text: 'Corpus: 1,204 docs, avg 312 tokens' },
        duration: 1500,
      },
      {
        agent: 'coder',
        action: 'Run classifier',
        tool: 'code_exec',
        thought: 'Execute the embedding + classification pipeline.',
        log: 'code_exec: 1,204 docs classified in 3.2s',
        memory: { kind: 'result', text: 'Accuracy 0.91, F1 0.89, latency 2.7ms/doc' },
        duration: 2200,
        output: {
          code: `from pipeline import Pipeline
p = Pipeline(model='bge-small', classifier='logreg')
results = p.run('corpus.jsonl')
print(results.metrics)
# {'accuracy': 0.91, 'f1': 0.89, 'latency_ms': 2.7}`,
        },
      },
      {
        agent: 'coder',
        action: 'Compute metrics',
        tool: 'calculator',
        thought: 'Aggregate precision, recall, F1.',
        log: 'calculator: precision 0.90, recall 0.88, F1 0.89',
        duration: 1200,
        output: {
          metrics: [
            { label: 'Accuracy', value: 91, unit: '%' },
            { label: 'F1', value: 89, unit: '%' },
            { label: 'Precision', value: 90, unit: '%' },
            { label: 'Recall', value: 88, unit: '%' },
            { label: 'Latency', value: 2.7, unit: 'ms' },
          ],
        },
      },
      {
        agent: 'writer',
        action: 'Write evaluation report',
        thought: 'Summarize pipeline results.',
        log: 'Writer produced evaluation report',
        duration: 1400,
        output: {
          markdown: '# NLP Pipeline Evaluation\n\n## Results\n| Metric | Value |\n|---|---|\n| Accuracy | 91% |\n| F1 | 89% |\n| Latency | 2.7ms/doc |\n\n## Notes\nClassifier meets the 85% F1 bar. Consider distillation for sub-2ms latency.',
          summary: 'NLP pipeline evaluation report: 91% accuracy, 89% F1, 2.7ms/doc latency across 1,204 documents.',
        },
      },
      {
        agent: 'critic',
        action: 'Sanity-check metrics',
        thought: 'Verify metric definitions and dataset split.',
        log: 'Critic: metrics valid. Suggest stratified k-fold for robustness.',
        duration: 1100,
      },
    ],
  },
];
