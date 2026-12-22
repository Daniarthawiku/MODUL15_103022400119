import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { Request, Response } from 'express';
import helmet from 'helmet';
import { AppModule } from '../src/app.module';

let cachedServer: ((req: Request, res: Response) => void) | null = null;

async function bootstrapServer() {
  if (!cachedServer) {
    const app = await NestFactory.create(AppModule);
    app.use(helmet());

    const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
    app.enableCors({ origin: corsOrigin ?? 'http://localhost:5173' });

    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    cachedServer = app.getHttpAdapter().getInstance();
  }
  return cachedServer;
}

export default async function handler(req: Request, res: Response) {
  const server = await bootstrapServer();
  return server(req, res);
}