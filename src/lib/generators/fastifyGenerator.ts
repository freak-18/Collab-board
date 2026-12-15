import type { BackendModel } from './types';
import type { Database } from '@/store/useAppStore';
import { generateModelSchema, getDbImports, getDbConnection, capitalize } from './shared';

export function generateFastifyCode(model: BackendModel, database: Database): string {
  const { routes, models } = model;
  const imports = getDbImports(database);
  const connection = getDbConnection(database);
  const schemas = models.map((m) => generateModelSchema(m, database)).join('\n\n');

  const routeHandlers = routes.map((r) => {
    const matchingModel = models.find((m) =>
      r.path.toLowerCase().includes(m.name.toLowerCase())
    ) || models[0];
    const modelName = matchingModel ? capitalize(matchingModel.name) : 'Resource';
    const validation = r.fields.length > 0
      ? `    const { ${r.fields.join(', ')} } = request.body;\n    if (${r.fields.map((f) => `!${f}`).join(' || ')}) {\n      return reply.status(400).send({ error: 'Missing required fields' });\n    }\n` : '';

    if (r.method === 'POST') {
      return `fastify.post('${r.path}', async (request, reply) => {
  try {
${validation}    const result = await ${modelName}.create(request.body);
    return reply.status(201).send({ success: true, data: result });
  } catch (err) {
    fastify.log.error(err);
    return reply.status(500).send({ error: 'Internal server error' });
  }
});`;
    }

    return `fastify.${r.method.toLowerCase()}('${r.path}', async (request, reply) => {
  try {
    const data = await ${modelName}.find${database === 'mongodb' ? '({})' : 'All()'};
    return reply.send({ success: true, data });
  } catch (err) {
    fastify.log.error(err);
    return reply.status(500).send({ error: 'Internal server error' });
  }
});`;
  }).join('\n\n');

  return `// ============================================
// FullStack Auto Architect — Fastify Server
// Database: ${database.toUpperCase()}
// ============================================

import Fastify from 'fastify';
import cors from '@fastify/cors';
${imports}
import 'dotenv/config';

const fastify = Fastify({ logger: true });
fastify.register(cors);

// Database Connection
${connection}

// ============================================
// Models
// ============================================

${schemas || '// No models detected'}

// ============================================
// Routes
// ============================================

fastify.get('/api/health', async () => ({
  status: 'ok', timestamp: new Date().toISOString()
}));

${routeHandlers || '// No routes detected'}

// Start Server
const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 5000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
start();
`;
}
