import { BedrockClient, ListFoundationModelsCommand } from '@aws-sdk/client-bedrock';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const creds = {
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};

console.log('Checking Bedrock model access...\n');
const bedrockClient = new BedrockClient(creds);
try {
  const res = await bedrockClient.send(new ListFoundationModelsCommand({ byOutputModality: 'TEXT' }));
  const models = res.foundationModels || [];
  const claude = models.filter(m => m.modelId.toLowerCase().includes('claude'));
  console.log('Claude models available:');
  claude.forEach(m => {
    console.log(` - ${m.modelId}`);
    console.log(`   Status: ${m.modelLifecycle?.status}`);
    console.log(`   InferenceTypes: ${m.inferenceTypesSupported?.join(', ')}`);
  });
} catch (e) {
  console.log('Bedrock list error:', e.message);
}
