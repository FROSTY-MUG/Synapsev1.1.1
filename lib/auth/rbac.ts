export type RoleName = 'admin' | 'cfo' | 'analyst' | 'viewer' | (string & {});

export type Permission =
  | 'voice:connect'
  | 'voice:execute'
  | 'voice:sensitive'
  | 'finance:read'
  | 'finance:write'
  | 'portfolio:analyze'
  | 'qburns:read'
  | 'investiq:read'
  | 'audit:read'
  | 'rbac:manage';

export interface RoleDefinition {
  name: RoleName;
  permissions: Permission[];
  description: string;
}

const DEFAULT_ROLES: Record<string, RoleDefinition> = {
  admin: {
    name: 'admin',
    description: 'Master Admin with unrestricted access across all Synapse OS layers',
    permissions: [
      'voice:connect',
      'voice:execute',
      'voice:sensitive',
      'finance:read',
      'finance:write',
      'portfolio:analyze',
      'qburns:read',
      'investiq:read',
      'audit:read',
      'rbac:manage',
    ],
  },
  cfo: {
    name: 'cfo',
    description: 'Chief Financial Officer with full financial read/write and voice execution',
    permissions: [
      'voice:connect',
      'voice:execute',
      'voice:sensitive',
      'finance:read',
      'finance:write',
      'portfolio:analyze',
      'qburns:read',
      'investiq:read',
      'audit:read',
    ],
  },
  analyst: {
    name: 'analyst',
    description: 'Financial Analyst with read and portfolio analysis permissions',
    permissions: [
      'voice:connect',
      'voice:execute',
      'finance:read',
      'portfolio:analyze',
      'qburns:read',
      'investiq:read',
    ],
  },
  viewer: {
    name: 'viewer',
    description: 'Read-only observer',
    permissions: ['finance:read', 'qburns:read', 'investiq:read'],
  },
};

export class RBACManager {
  private roles = new Map<string, Set<Permission>>();

  constructor(initialRoles: Record<string, RoleDefinition> = DEFAULT_ROLES) {
    for (const [name, def] of Object.entries(initialRoles)) {
      this.roles.set(name, new Set(def.permissions));
    }
  }

  registerRole(name: RoleName, permissions: Permission[]): void {
    this.roles.set(name, new Set(permissions));
  }

  hasPermission(role: RoleName | undefined, permission: Permission): boolean {
    if (!role) return false;
    const perms = this.roles.get(role);
    if (!perms) return false;
    return perms.has(permission);
  }

  requirePermission(role: RoleName | undefined, permission: Permission): void {
    if (!this.hasPermission(role, permission)) {
      throw new Error(`RBAC_DENIED: Role "${role ?? 'anonymous'}" lacks permission "${permission}"`);
    }
  }

  getPermissions(role: RoleName): Permission[] {
    return Array.from(this.roles.get(role) ?? []);
  }
}

export const rbac = new RBACManager();
