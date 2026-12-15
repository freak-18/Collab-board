import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const bedrock = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function testModel(modelId, label) {
  process.stdout.write(`Testing ${label}... `);
  try {
    const cmd = new InvokeModelCommand({
      modelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 20,
        messages: [{ role: 'user', content: 'Reply with just: WORKING' }],
      }),
    });
    const res = await bedrock.send(cmd);
    const out = JSON.parse(Buffer.from(res.body).toString());
    console.log('PASS -', out.content[0].text.trim());
  } catch (e) {
    console.log('FAIL -', e.message.slice(0, 120));
  }
}

await testModel('anthropic.claude-haiku-4-5-20251001-v1:0',   'Claude Haiku 4.5 (no prefix)');
await testModel('anthropic.claude-sonnet-4-5-20250929-v1:0',  'Claude Sonnet 4.5 (no prefix)');
await testModel('us.anthropic.claude-haiku-4-5-20251001-v1:0',  'Claude Haiku 4.5 (us prefix)');
await testModel('us.anthropic.claude-sonnet-4-5-20250929-v1:0', 'Claude Sonnet 4.5 (us prefix)');
await testModel('anthropic.claude-3-sonnet-20240229-v1:0',    'Claude 3 Sonnet (no prefix)');
await testModel('anthropic.claude-3-haiku-20240307-v1:0',     'Claude 3 Haiku (no prefix)');
console.log('\nDone.');
