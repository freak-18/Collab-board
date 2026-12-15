import type { BackendModel } from './types';
import type { Database } from '@/store/useAppStore';
import { capitalize } from './shared';

function pyType(t: string): string {
  switch (t) {
    case 'number': return 'Integer';
    case 'email': case 'password': case 'text': return 'String(255)';
    case 'date': return 'DateTime';
    case 'checkbox': return 'Boolean';
    default: return 'String(255)';
  }
}

function mongoModel(m: { name: string; fields: { name: string; type: string }[] }): string {
  const fields = m.fields.map((f) => {
    const ft = f.type === 'number' ? 'FloatField' : f.type === 'date' ? 'DateTimeField' : f.type === 'checkbox' ? 'BooleanField' : 'StringField';
    return `    ${f.name} = db.${ft}(required=True)`;
  }).join('\n');
  return `class ${capitalize(m.name)}(db.Document):\n${fields || '    pass'}`;
}

function sqlModel(m: { name: string; fields: { name: string; type: string }[] }): string {
  const fields = m.fields.map((f) =>
    `    ${f.name} = db.Column(db.${pyType(f.type)}, nullable=False)`
  ).join('\n');
  return `class ${capitalize(m.name)}(db.Model):\n    id = db.Column(db.Integer, primary_key=True)\n${fields}`;
}

export function generateFlaskCode(model: BackendModel, database: Database): string {
  const { routes, models } = model;
  const isMongo = database === 'mongodb';

  const dbImport = isMongo
    ? 'import mongoengine as me'
    : 'from flask_sqlalchemy import SQLAlchemy';

  const dbInit = isMongo
    ? `me.connect(host=os.getenv('MONGODB_URI', 'mongodb://localhost:27017/autobackend'))`
    : `app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', '${database === 'sqlite' ? 'sqlite:///app.db' : database === 'postgresql' ? 'postgresql://localhost/autobackend' : 'mysql://localhost/autobackend'}')
db = SQLAlchemy(app)`;

  // Fix ${id} placeholders in paths -> Flask <string:item_id> syntax
  const fixPath = (path: string) => path.replace(/\$\{[^}]+\}/g, '<string:item_id>');

  const mongoModelFixed = (m: { name: string; fields: { name: string; type: string }[] }) => {
    const fields = m.fields.map((f) => {
      const ft = f.type === 'number' ? 'FloatField' : f.type === 'date' ? 'DateTimeField' : f.type === 'checkbox' ? 'BooleanField' : 'StringField';
      return `    ${f.name} = me.${ft}(required=True)`;
    }).join('\n');
    return `class ${capitalize(m.name)}(me.Document):\n${fields || '    pass'}`;
  };

  const schemas = models.map((m) => isMongo ? mongoModelFixed(m) : sqlModel(m)).join('\n\n');

  const routeHandlers = routes.map((r) => {
    const matchingModel = models.find((m_) =>
      r.path.toLowerCase().includes(m_.name.toLowerCase())
    ) || models[0];
    const mn = matchingModel ? capitalize(matchingModel.name) : 'Resource';
    const fixedPath = fixPath(r.path);
    const funcName = fixedPath.replace(/[^a-zA-Z]/g, '_').replace(/^_+|_+$/g, '') || 'index';
    const hasIdParam = fixedPath.includes('<string:item_id>');
    const idParam = hasIdParam ? ', item_id' : '';

    if (r.method === 'DELETE') {
      return `@app.route('${fixedPath}', methods=['DELETE'])
def ${funcName}(${hasIdParam ? 'item_id' : ''}):
    try:
        obj = ${mn}.${isMongo ? 'objects(id=item_id).first()' : 'query.get(item_id)'}
        if not obj:
            return jsonify(error='Not found'), 404
        ${isMongo ? 'obj.delete()' : 'db.session.delete(obj)\n        db.session.commit()'}
        return jsonify(success=True), 204
    except Exception as e:
        return jsonify(error=str(e)), 500`;
    }

    if (r.method === 'POST') {
      const val = r.fields.length > 0
        ? `    data = request.get_json()\n    ${r.fields.map((f) => `if not data.get('${f}'):\n        return jsonify(error='${f} is required'), 400`).join('\n    ')}\n`
        : '    data = request.get_json()\n';
      return `@app.route('${fixedPath}', methods=['POST'])
def ${funcName}():
${val}    try:
        obj = ${mn}(**data)
        ${isMongo ? 'obj.save()' : 'db.session.add(obj)\n        db.session.commit()'}
        return jsonify(success=True), 201
    except Exception as e:
        return jsonify(error=str(e)), 500`;
    }

    return `@app.route('${fixedPath}', methods=['${r.method}'])
def ${funcName}(${hasIdParam ? 'item_id' : ''}):
    try:
        items = ${mn}.${isMongo ? 'objects()' : 'query.all()'}
        return jsonify(success=True, data=[${isMongo ? 'i.to_mongo().to_dict()' : 'vars(i)'} for i in items])
    except Exception as e:
        return jsonify(error=str(e)), 500`;
  }).join('\n\n');

  const requirements = isMongo
    ? 'flask-cors\nmongoengine\npymongo\npython-dotenv'
    : database === 'postgresql'
    ? 'flask-cors\nflask-sqlalchemy\npsycopg2-binary\npython-dotenv'
    : database === 'mysql'
    ? 'flask-cors\nflask-sqlalchemy\nmysql-connector-python\npython-dotenv'
    : 'flask-cors\nflask-sqlalchemy\npython-dotenv';

  return `# ============================================
# FullStack Auto Architect — Flask Server
# Database: ${database.toUpperCase()}
# ============================================

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
${dbImport}
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, origins=['http://localhost:3000', 'http://127.0.0.1:3000'])

# Database
${dbInit}

# ============================================
# Models
# ============================================

${schemas || '# No models detected'}

# ============================================
# Routes
# ============================================

@app.route('/api/health')
def health():
    return jsonify(status='ok')

${routeHandlers || '# No routes detected'}

if __name__ == '__main__':
    ${!isMongo ? 'with app.app_context():\n        db.create_all()\n    ' : ''}app.run(debug=True, port=int(os.getenv('PORT', 5000)))
`;
}
