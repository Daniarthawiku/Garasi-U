import type { IncomingMessage, ServerResponse } from 'node:http';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { RequestHandler } from 'express';
import * as helmetModule from 'helmet';
import type { HelmetOptions } from 'helmet';
import { AppModule } from './app.module.js';

type HelmetFn = (options?: Readonly<HelmetOptions>) => RequestHandler;
type ExpressHandler = (req: IncomingMessage, res: ServerResponse) => void;

async function createConfiguredApp(): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set('trust proxy', 1);

  const helmet = (
    typeof helmetModule.default === 'function'
      ? helmetModule.default
      : helmetModule
  ) as unknown as HelmetFn;

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  const rawCorsOrigin = process.env.CORS_ORIGIN ?? process.env.FRONTEND_URL;
  const corsOrigin = rawCorsOrigin
    ?.split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: corsOrigin?.length
      ? corsOrigin
      : ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  return app;
}

let cachedHandlerPromise: Promise<ExpressHandler> | null = null;

function getServerlessHandler(): Promise<ExpressHandler> {
  if (!cachedHandlerPromise) {
    cachedHandlerPromise = createConfiguredApp()
      .then(async (app) => {
        await app.init();
        return app.getHttpAdapter().getInstance() as ExpressHandler;
      })
      .catch((error: unknown) => {
        cachedHandlerPromise = null;
        throw error;
      });
  }
  return cachedHandlerPromise;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const expressHandler = await getServerlessHandler();
  await new Promise<void>((resolve, reject) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    res.once('error', reject);
    expressHandler(req, res);
  });
}

async function bootstrap(): Promise<void> {
  const app = await createConfiguredApp();
  const port = process.env.PORT ?? 4000;
  await app.listen(port, '0.0.0.0');
}

if (!process.env.VERCEL) {
  void bootstrap();
}
