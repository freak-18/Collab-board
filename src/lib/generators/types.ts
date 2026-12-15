export interface RouteInfo {
  method: string;
  path: string;
  fields: string[];
}

export interface ModelField {
  name: string;
  type: string;
}

export interface ModelInfo {
  name: string;
  fields: ModelField[];
}

export interface BackendModel {
  routes: RouteInfo[];
  models: ModelInfo[];
}
