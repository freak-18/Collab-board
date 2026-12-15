import { create } from 'zustand';
import type { Node, Edge } from '@xyflow/react';
import { parseFrontendCode, type ParseResult } from '@/lib/parser';
import { generateFlowFromParse } from '@/lib/flowGenerator';
import { generateCode, extractBackendModel } from '@/lib/generators';
import { SAMPLE_FRONTEND_CODE } from '@/lib/sampleCode';
import type { GeneratedFile } from '@/lib/claudeGenerator';

export type Framework = 'express' | 'fastify' | 'flask' | 'django';
export type Database = 'mongodb' | 'mysql' | 'postgresql' | 'sqlite';

interface AppState {
  frontendCode: string;
  setFrontendCode: (code: string) => void;

  // Groq-generated frontend files (from FrontendBuilder)
  generatedFrontendFiles: GeneratedFile[];
  setGeneratedFrontendFiles: (files: GeneratedFile[]) => void;

  framework: Framework;
  setFramework: (fw: Framework) => void;

  database: Database;
  setDatabase: (db: Database) => void;

  parseResult: ParseResult | null;
  analysisStats: { forms: number; endpoints: number; fields: number } | null;

  nodes: Node[];
  edges: Edge[];
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;

  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  updateNodeData: (nodeId: string, data: Record<string, unknown>) => void;

  generatedCode: string;

  analyze: () => void;
  regenerateCode: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  frontendCode: SAMPLE_FRONTEND_CODE,
  generatedFrontendFiles: [],
  framework: 'express',
  database: 'mongodb',
  parseResult: null,
  analysisStats: null,
  nodes: [],
  edges: [],
  selectedNodeId: null,
  generatedCode: '',

  setFrontendCode: (code) => set({ frontendCode: code }),
  setGeneratedFrontendFiles: (files) => set({ generatedFrontendFiles: files }),

  setFramework: (framework) => {
    set({ framework });
    get().regenerateCode();
  },

  setDatabase: (database) => {
    set({ database });
    get().regenerateCode();
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  updateNodeData: (nodeId, data) => {
    const nodes = get().nodes.map((n) =>
      n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
    );
    set({ nodes });
    get().regenerateCode();
  },

  analyze: () => {
    const { frontendCode, framework, database } = get();
    const result = parseFrontendCode(frontendCode);
    const { nodes, edges } = generateFlowFromParse(result);
    const model = extractBackendModel(nodes, edges);
    const code = generateCode(model, framework, database);
    set({
      parseResult: result,
      analysisStats: {
        forms: result.forms.length,
        endpoints: result.endpoints.length,
        fields: result.allFields.length,
      },
      nodes,
      edges,
      generatedCode: code,
    });
  },

  regenerateCode: () => {
    const { nodes, edges, framework, database } = get();
    if (nodes.length === 0) return;
    const model = extractBackendModel(nodes, edges);
    const code = generateCode(model, framework, database);
    set({ generatedCode: code });
  },
}));
