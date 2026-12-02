import { Controller, Get, Header, Module, Query, Req } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { Request } from 'express';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { AnalyticsModule } from './analytics/analytics.module';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';
import { AuditLogModule } from './common/audit/audit-log.service';
import { validateEnv } from './common/config/env.validation';
import { Public } from './common/decorators/public.decorator';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { TenantContextInterceptor } from './common/interceptors/tenant-context.interceptor';
import { DatabaseModule } from './database/database.module';
import { DocumentsModule } from './documents/documents.module';
import { HandoffModule } from './handoff/handoff.module';
import { EmbeddingsModule } from './infra/embeddings/embeddings.module';
import { RabbitMqModule } from './infra/rabbitmq/rabbitmq.module';
import { RedisModule } from './infra/redis/redis.module';
import { IngestionModule } from './ingestion/ingestion.module';
import { DemoTenantsBootstrapService } from './seed/demo-tenants.seed';
import { TenantsModule } from './tenants/tenants.module';
import { UsersModule } from './users/users.module';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'ai-support-platform-backend',
      timestamp: new Date().toISOString(),
    };
  }
}

function normalizeExternalUrl(value: string | undefined, fallback: string): string {
  const raw = (value || fallback).trim().replace(/\/+$/, '');
  if (!raw) return fallback;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw)) {
    return `http://${raw}`;
  }
  const host = raw.includes('.') ? raw : `${raw}.onrender.com`;
  return `https://${host}`;
}

@ApiExcludeController()
@Controller()
export class WidgetStaticController {
  @Public()
  @Get()
  getRootStatus() {
    return {
      status: 'ok',
      service: 'ai-support-platform-backend',
      health: '/health',
      docs: '/api-docs',
      widgetDemo: '/widget-demo',
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get('widget.js')
  @Header('Content-Type', 'application/javascript; charset=utf-8')
  @Header('Cross-Origin-Resource-Policy', 'cross-origin')
  @Header('Cache-Control', 'public, max-age=300')
  getWidgetJs(): string {
    return readFileSync(resolve(process.cwd(), '../widget/src/widget.js'), 'utf8');
  }

  @Public()
  @Get('widget-demo')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getWidgetDemoHtml(@Req() req: Request, @Query('tenant') tenant?: string): string {
    const activeTenant = tenant === 'city-clinic' ? 'city-clinic' : 'oil-supply';
    const forwardedProto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
    const requestOrigin = req.get('host')
      ? `${forwardedProto || req.protocol || 'http'}://${req.get('host')}`
      : 'http://localhost:4000';
    const apiUrl = normalizeExternalUrl(
      process.env.PUBLIC_API_URL,
      requestOrigin,
    );
    const dashboardUrl = normalizeExternalUrl(
      process.env.PUBLIC_DASHBOARD_URL || process.env.FRONTEND_URL,
      'http://localhost:3000',
    );
    const html = readFileSync(resolve(process.cwd(), '../widget/demo.html'), 'utf8');
    return html
      .replace('data-tenant-key="oil-supply"', `data-tenant-key="${activeTenant}"`)
      .replace('src="./src/widget.js"', `src="${apiUrl}/widget.js"`)
      .replace(/http:\/\/localhost:4000/g, apiUrl)
      .replace(/http:\/\/localhost:3000/g, dashboardUrl);
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 100,
      },
    ]),
    DatabaseModule,
    AuditLogModule,
    RedisModule,
    RabbitMqModule,
    EmbeddingsModule,
    AuthModule,
    TenantsModule,
    UsersModule,
    DocumentsModule,
    IngestionModule,
    ChatModule,
    HandoffModule,
    AnalyticsModule,
  ],
  controllers: [HealthController, WidgetStaticController],
  providers: [
    DemoTenantsBootstrapService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TenantContextInterceptor,
    },
  ],
})
export class AppModule {}
