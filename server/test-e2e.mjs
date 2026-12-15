import { BedrockRuntimeClient, InvokeModelCommand, InvokeModelWithResponseStreamCommand } from '@aws-sdk/client-bedrock-runtime';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const bedrock = new BedrockRuntimeClient({
  region: 'us-west-2',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const PARSE_MODEL    = 'us.anthropic.claude-3-haiku-20240307-v1:0';
const GENERATE_MODEL = 'us.anthropic.claude-haiku-4-5-20251001-v1:0';

// Test 1: parse-components
console.log('Test 1: parse-components...');
try {
  const cmd = new InvokeModelCommand({
    modelId: PARSE_MODEL,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 500,
      temperature: 0.1,
      system: 'Return ONLY a JSON array of component specs: [{name,type,route,apiEndpoint,fields,description}]',
      messages: [{ role: 'user', content: 'App: login page' }],
    }),
  });
  const res = await bedrock.send(cmd);
  const text = JSON.parse(Buffer.from(res.body).toString()).content[0].text;
  console.log('  PASS - Response:', text.slice(0, 100));
} catch (e) {
  console.log('  FAIL -', e.message);
}

// Test 2: generate streaming
console.log('\nTest 2: generate (streaming)...');
try {
  const cmd = new InvokeModelWithResponseStreamCommand({
    modelId: GENERATE_MODEL,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 200,
      temperature: 0.1,
      system: 'Output only: ===FILE: src/App.jsx===\nexport default function App(){return <div>Hello</div>;}\n===END===',
      messages: [{ role: 'user', content: 'Build a hello world app' }],
    }),
  });
  const res = await bedrock.send(cmd);
  let out = '';
  for await (const chunk of res.body) {
    if (!chunk.chunk?.bytes) continue;
    const p = JSON.parse(Buffer.from(chunk.chunk.bytes).toString());
    if (p.type === 'content_block_delta' && p.delta?.text) out += p.delta.text;
  }
  console.log('  PASS - Streamed:', out.slice(0, 150));
} catch (e) {
  console.log('  FAIL -', e.message);
}

console.log('\nDone.');
