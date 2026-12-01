import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { TenantContextService } from '../common/context/tenant-context.service';

@Injectable()
export class RlsTransactionService {
  private hasAppTenantRole: boolean | null = null;

  constructor(
    private readonly dataSource: DataSource,
    private readonly tenantContext: TenantContextService,
  ) {}

  private async ensureRoleChecked(manager: EntityManager): Promise<boolean> {
    if (this.hasAppTenantRole !== null) {
      return this.hasAppTenantRole;
    }
    try {
      const rows = await manager.query(
        `SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'app_tenant_user' AND pg_has_role(current_user, 'app_tenant_user', 'SET') LIMIT 1;`,
      );
      this.hasAppTenantRole = Array.isArray(rows) && rows.length > 0;
    } catch {
      this.hasAppTenantRole = false;
    }
    return this.hasAppTenantRole;
  }

  async applyTenantContext(
    manager: EntityManager,
    tenantId: string,
  ): Promise<void> {
    if (await this.ensureRoleChecked(manager)) {
      await manager.query(`SET LOCAL ROLE app_tenant_user;`);
    }
    await manager.query(
      `SELECT set_config('app.current_tenant_id', $1, true);`,
      [tenantId],
    );
  }

  async runWithTenant<T>(
    tenantId: string,
    callback: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    if (!tenantId) {
      throw new Error('tenantId is required for runWithTenant');
    }

    return this.dataSource.transaction(async (manager) => {
      await this.applyTenantContext(manager, tenantId);
      return callback(manager);
    });
  }

  async runInCurrentTenant<T>(
    callback: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    const tenantId = this.tenantContext.requireTenantId();
    return this.runWithTenant(tenantId, callback);
  }

  async runWithoutTenantContext<T>(
    callback: (manager: EntityManager) => Promise<T>,
  ): Promise<T> {
    return this.dataSource.transaction(async (manager) => {
      if (await this.ensureRoleChecked(manager)) {
        await manager.query(`SET LOCAL ROLE app_tenant_user;`);
      }
      await manager.query(`SELECT set_config('app.current_tenant_id', '', true);`);
      return callback(manager);
    });
  }
}
