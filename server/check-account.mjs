import { STSClient, GetCallerIdentityCommand } from '@aws-sdk/client-sts';
import { BedrockClient, ListFoundationModelsCommand } from '@aws-sdk/client-bedrock';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const creds = {
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};

// Check who this IAM key belongs to
const sts = new STSClient(creds);
try {
  const id = await sts.send(new GetCallerIdentityCommand({}));
  console.log('Account ID:', id.Account);
  console.log('User ARN:', id.Arn);
  console.log('User ID:', id.UserId);
} catch (e) {
  console.log('STS failed:', e.message);
}

// List available Bedrock models
const bedrockClient = new BedrockClient(creds);
try {
  const models = await bedrockClient.send(new ListFoundationModelsCommand({}));
  const allModels = models.foundationModels || models.modelSummaries || [];
  const claude = allModels.filter(m => m.modelId.includes('claude'));
  console.log('\nAvailable Claude models on this account:');
  claude.forEach(m => console.log(' -', m.modelId, '|', m.modelLifecycle?.status));
} catch (e) {
  console.log('ListFoundationModels failed:', e.message);
}
