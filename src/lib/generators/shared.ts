import type { ModelInfo } from './types';
import type { Database } from '@/store/useAppStore';

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function mongooseType(t: string): string {
  switch (t) {
    case 'email': case 'password': case 'text': return 'String';
    case 'number': return 'Number';
    case 'date': return 'Date';
    case 'checkbox': return 'Boolean';
    default: return 'String';
  }
}

function sqlType(t: string, db: Database): string {
  const isSeq = db !== 'sqlite';
  switch (t) {
    case 'email': case 'password': case 'text':
      return isSeq ? 'DataTypes.STRING' : 'TEXT';
    case 'number':
      return isSeq ? 'DataTypes.INTEGER' : 'INTEGER';
    case 'date':
      return isSeq ? 'DataTypes.DATE' : 'DATETIME';
    case 'checkbox':
      return isSeq ? 'DataTypes.BOOLEAN' : 'BOOLEAN';
    default:
      return isSeq ? 'DataTypes.STRING' : 'TEXT';
  }
}

export function generateModelSchema(model: ModelInfo, database: Database): string {
  // Sanitize name — strip path segments, ${} placeholders, special chars
  const rawName = model.name
    .replace(/\$\{[^}]*\}/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .replace(/^\d+/, '');
  const name = capitalize(rawName || 'Resource');

  const fields = model.fields.length > 0
    ? model.fields
    : [{ name: 'name', type: 'text' }, { name: 'createdAt', type: 'date' }];

  if (database === 'mongodb') {
    const fieldLines = fields.map((f) =>
      `  ${f.name}: { type: ${mongooseType(f.type)}, required: ${f.name === 'createdAt' ? 'false' : 'true'} }`
    ).join(',\n');
    return `const ${name}Schema = new mongoose.Schema({\n${fieldLines}\n}, { timestamps: true });\nconst ${name} = mongoose.model('${name}', ${name}Schema);`;
  }

  const fieldLines = fields.map((f) =>
    `  ${f.name}: { type: ${sqlType(f.type, database)}, allowNull: ${f.name === 'createdAt' ? 'true' : 'false'} }`
  ).join(',\n');
  return `const ${name} = sequelize.define('${name}', {\n${fieldLines}\n});`;
}

export function getDbImports(database: Database): string {
  if (database === 'mongodb') return "import mongoose from 'mongoose';";
  return "import { Sequelize, DataTypes } from 'sequelize';";
}

export function getDbConnection(database: Database): string {
  if (database === 'mongodb') {
    return `mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/autobackend')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ DB Error:', err));`;
  }
  if (database === 'postgresql') {
    return `const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgres://localhost:5432/autobackend');
sequelize.authenticate().then(() => console.log('✅ PostgreSQL Connected'));`;
  }
  if (database === 'mysql') {
    return `const sequelize = new Sequelize(process.env.DATABASE_URL || 'mysql://root@localhost:3306/autobackend');
sequelize.authenticate().then(() => console.log('✅ MySQL Connected'));`;
  }
  return `const sequelize = new Sequelize({ dialect: 'sqlite', storage: './database.sqlite' });
sequelize.authenticate().then(() => console.log('✅ SQLite Connected'));`;
}
