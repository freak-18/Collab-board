import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const b = new BedrockRuntimeClient({
  region: 'us-west-2',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const models = [
  'anthropic.claude-3-sonnet-20240229-v1:0',
  'us.anthropic.claude-3-sonnet-20240229-v1:0',
  'anthropic.claude-3-haiku-20240307-v1:0',
  'us.anthropic.claude-3-haiku-20240307-v1:0',
  'us.anthropic.claude-haiku-4-5-20251001-v1:0',
];

for (const m of models) {
  process.stdout.write(`Testing ${m}... `);
  try {
    const r = await b.send(new InvokeModelCommand({
      modelId: m,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      }),
    }));
    const o = JSON.parse(Buffer.from(r.body).toString());
    console.log('PASS -', o.content[0].text.trim());
  } catch (e) {
    console.log('FAIL -', e.message.slice(0, 120));
  }
}
