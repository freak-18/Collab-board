import type { Node, Edge } from '@xyflow/react';
import type { BackendModel, RouteInfo, ModelInfo } from './types';
import type { Framework, Database } from '@/store/useAppStore';
import { generateExpressCode } from './expressGenerator';
import { generateFastifyCode } from './fastifyGenerator';
import { generateFlaskCode } from './flaskGenerator';
import { generateDjangoCode } from './djangoGenerator';

export type { BackendModel, RouteInfo, ModelInfo };

export function extractBackendModel(nodes: Node[], edges: Edge[]): BackendModel {
  const routes: RouteInfo[] = [];
  const models: ModelInfo[] = [];

  const routeNodes = nodes.filter((n) => n.type === 'routeNode');
  const modelNodes = nodes.filter((n) => n.type === 'modelNode');
  const validationNodes = nodes.filter((n) => n.type === 'validationNode');

  routeNodes.forEach((rn) => {
    const d = rn.data as { method: string; path: string };
    // Find connected validation node to get fields
    const connectedEdge = edges.find((e) => e.source === rn.id);
    let fields: string[] = [];
    if (connectedEdge) {
      const targetNode = validationNodes.find((n) => n.id === connectedEdge.target);
      if (targetNode) {
        fields = ((targetNode.data as { fields: string[] }).fields) || [];
      }
    }
    routes.push({ method: d.method, path: d.path, fields });
  });

  modelNodes.forEach((mn) => {
    const d = mn.data as { name: string; fields: { name: string; type: string }[] };
    models.push({ name: d.name, fields: d.fields || [] });
  });

  return { routes, models };
}

export function generateCode(model: BackendModel, framework: Framework, database: Database): string {
  switch (framework) {
    case 'express': return generateExpressCode(model, database);
    case 'fastify': return generateFastifyCode(model, database);
    case 'flask': return generateFlaskCode(model, database);
    case 'django': return generateDjangoCode(model, database);
    default: return generateExpressCode(model, database);
  }
}
