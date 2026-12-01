export interface MenuMeta {
  label: string;
  icon?: string;
  order?: number;
}

export interface RawRouteNode {
  id?: string;
  path?: string;
  component?: string;
  loader?: string;
  data?: string;
  menu?: MenuMeta;
  children?: RawRouteNode[];
}

export interface TenantFile {
  id: string;
  label: string;
  tokens: string;
  routes: RawRouteNode[];
}

export interface Catalog {
  default: string;
  tenants: { id: string; label: string }[];
}

export interface MenuItem {
  fullPath: string;
  label: string;
  icon?: string;
}
