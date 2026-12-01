import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';

function normalizePublicUrl(value: string | undefined, fallback: string): string {
  const raw = (value || fallback).trim().replace(/\/+$/, '');
  if (!raw) return fallback;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw)) {
    return `http://${raw}`;
  }
  const host = raw.includes('.') ? raw : `${raw}.onrender.com`;
  return `https://${host}`;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const httpServer = app.getHttpAdapter().getInstance();
  if (typeof httpServer?.set === 'function') {
    httpServer.set('trust proxy', 1);
  }

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", 'https:'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", 'https:', 'wss:', 'http:', 'ws:'],
        },
      },
    }),
  );

  app.use(cookieParser());
  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const publicDashboardUrl = normalizePublicUrl(
    process.env.PUBLIC_DASHBOARD_URL || process.env.FRONTEND_URL,
    'http://localhost:3000',
  );
  const publicApiUrl = normalizePublicUrl(
    process.env.PUBLIC_API_URL,
    'http://localhost:4000',
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('AI Support Platform API')
    .setDescription(
      `Multi-tenant AI customer support platform with PostgreSQL RLS, pgvector RAG, RabbitMQ ingestion, and real-time human handoff. [Back to Admin Dashboard](${publicDashboardUrl}) | [Back to Customer Portal](${publicApiUrl}/widget-demo)`,
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const openApiDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api-docs', app, openApiDocument, {
    jsonDocumentUrl: 'api-docs-json',
    customSiteTitle: 'AI Support Platform — API Documentation',
    customJsStr: `
      document.addEventListener('click', function (e) {
        var link = e.target && e.target.closest ? e.target.closest('.swagger-ui .info .description a') : null;
        if (link && link.href) {
          e.preventDefault();
          e.stopPropagation();
          window.location.href = link.href;
        }
      }, true);
    `,
    customCss: `
      .swagger-ui .info .description a {
        display: inline-block;
        margin-top: 10px;
        margin-right: 10px;
        padding: 7px 14px;
        background: #1d4ed8;
        color: #ffffff !important;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 13px;
      }
      .swagger-ui .info .description a:hover {
        background: #1e40af;
      }
    `,
  });

  const port = Number(process.env.PORT || 4000);
  await app.listen(port, '0.0.0.0');
}

void bootstrap();
