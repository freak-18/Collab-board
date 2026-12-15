import { BedrockClient, ListFoundationModelsCommand } from '@aws-sdk/client-bedrock';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const regions = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1'];

for (const region of regions) {
  const creds = {
    region,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  };

  process.stdout.write(`\n[${region}] Listing models... `);
  try {
    const bc = new BedrockClient(creds);
    const res = await bc.send(new ListFoundationModelsCommand({}));
    const all = res.foundationModels || res.modelSummaries || [];
    const claude = all.filter(m => m.modelId?.toLowerCase().includes('claude'));
    if (claude.length === 0) {
      console.log('No Claude models found');
    } else {
      console.log(`Found ${claude.length} Claude models:`);
      claude.forEach(m => console.log(`  - ${m.modelId} [${m.modelLifecycle?.status}] inferenceTypes: ${m.inferenceTypesSupported?.join(',')}`));
    }
  } catch (e) {
    console.log('Error:', e.message.slice(0, 80));
  }

  // Try direct invoke in this region
  process.stdout.write(`[${region}] Testing invoke... `);
  try {
    const brc = new BedrockRuntimeClient(creds);
    const cmd = new InvokeModelCommand({
      modelId: 'us.anthropic.claude-sonnet-4-5-20250929-v1:0',
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      }),
    });
    const r = await brc.send(cmd);
    const out = JSON.parse(Buffer.from(r.body).toString());
    console.log('PASS -', out.content[0].text.trim());
  } catch (e) {
    console.log('FAIL -', e.message.slice(0, 100));
  }
}
