import { BedrockRuntimeClient, InvokeModelWithResponseStreamCommand } from '@aws-sdk/client-bedrock-runtime';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

const bedrock = new BedrockRuntimeClient({
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

try {
  const command = new InvokeModelWithResponseStreamCommand({
    modelId: 'amazon.nova-pro-v1:0',
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      messages: [{ role: 'user', content: [{ text: 'Write a 3-line React button component' }] }],
      inferenceConfig: { max_new_tokens: 200, temperature: 0.1 },
    }),
  });

  const response = await bedrock.send(command);
  let buffer = '';
  for await (const chunk of response.body) {
    if (!chunk.chunk?.bytes) continue;
    const parsed = JSON.parse(Buffer.from(chunk.chunk.bytes).toString());
    const text = parsed.contentBlockDelta?.delta?.text ?? null;
    if (text) { buffer += text; process.stdout.write(text); }
  }
  console.log('\n\n✅ Nova Pro streaming works! Total chars:', buffer.length);
} catch (e) {
  console.error('❌ FAILED:', e.name, e.message);
}
