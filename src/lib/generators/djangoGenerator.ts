import type { BackendModel } from './types';
import type { Database } from '@/store/useAppStore';
import { capitalize } from './shared';

function djangoFieldType(t: string): string {
  switch (t) {
    case 'email': return 'EmailField(max_length=255)';
    case 'number': return 'IntegerField()';
    case 'password': return 'CharField(max_length=128)';
    case 'date': return 'DateTimeField(auto_now_add=True)';
    case 'checkbox': return 'BooleanField(default=False)';
    default: return 'CharField(max_length=255)';
  }
}

export function generateDjangoCode(model: BackendModel, database: Database): string {
  const { routes, models } = model;

  const dbConfig = database === 'mongodb'
    ? `# Note: Django + MongoDB requires djongo\nDATABASES = {\n    'default': {\n        'ENGINE': 'djongo',\n        'NAME': 'autobackend',\n    }\n}`
    : database === 'postgresql'
    ? `DATABASES = {\n    'default': {\n        'ENGINE': 'django.db.backends.postgresql',\n        'NAME': 'autobackend',\n        'HOST': 'localhost',\n        'PORT': '5432',\n    }\n}`
    : database === 'mysql'
    ? `DATABASES = {\n    'default': {\n        'ENGINE': 'django.db.backends.mysql',\n        'NAME': 'autobackend',\n        'HOST': 'localhost',\n        'PORT': '3306',\n    }\n}`
    : `DATABASES = {\n    'default': {\n        'ENGINE': 'django.db.backends.sqlite3',\n        'NAME': BASE_DIR / 'db.sqlite3',\n    }\n}`;

  const modelDefs = models.map((m) => {
    const fields = m.fields.map((f) =>
      `    ${f.name} = models.${djangoFieldType(f.type)}`
    ).join('\n');
    return `class ${capitalize(m.name)}(models.Model):\n${fields || '    pass'}\n\n    def __str__(self):\n        return f"${capitalize(m.name)} #{self.pk}"`;
  }).join('\n\n');

  const viewDefs = routes.map((r) => {
    const matchingModel = models.find((m_) =>
      r.path.toLowerCase().includes(m_.name.toLowerCase())
    ) || models[0];
    const mn = matchingModel ? capitalize(matchingModel.name) : 'Resource';
    const funcName = r.path.replace(/[^a-zA-Z]/g, '_').replace(/^_+|_+$/g, '') || 'index';

    if (r.method === 'POST') {
      return `@csrf_exempt\ndef ${funcName}(request):\n    if request.method != 'POST':\n        return JsonResponse({'error': 'Method not allowed'}, status=405)\n    try:\n        data = json.loads(request.body)\n        obj = ${mn}.objects.create(**data)\n        return JsonResponse({'success': True, 'id': obj.pk}, status=201)\n    except Exception as e:\n        return JsonResponse({'error': str(e)}, status=500)`;
    }

    return `def ${funcName}(request):\n    try:\n        items = list(${mn}.objects.values())\n        return JsonResponse({'success': True, 'data': items})\n    except Exception as e:\n        return JsonResponse({'error': str(e)}, status=500)`;
  }).join('\n\n');

  const urlPatterns = routes.map((r) => {
    const funcName = r.path.replace(/[^a-zA-Z]/g, '_').replace(/^_+|_+$/g, '') || 'index';
    const cleanPath = r.path.replace(/^\//, '');
    return `    path('${cleanPath}', views.${funcName}),`;
  }).join('\n');

  return `# ============================================
# FullStack Auto Architect — Django Project
# Database: ${database.toUpperCase()}
# ============================================

# --- settings.py ---
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent.parent

${dbConfig}

INSTALLED_APPS = [
    'django.contrib.contenttypes',
    'django.contrib.auth',
    'corsheaders',
    'api',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
]

CORS_ALLOW_ALL_ORIGINS = True

# --- api/models.py ---
from django.db import models

${modelDefs || '# No models detected'}

# --- api/views.py ---
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import *

def health(request):
    return JsonResponse({'status': 'ok'})

${viewDefs || '# No views detected'}

# --- api/urls.py ---
from django.urls import path
from . import views

urlpatterns = [
    path('api/health', views.health),
${urlPatterns}
]

# --- manage.py ---
# python manage.py runserver 5000
`;
}
