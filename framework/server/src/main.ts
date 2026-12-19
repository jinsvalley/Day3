import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { AppModule } from "./app.module";

async function bootstrap() {
  const databasePath = resolve(process.env.DATABASE_PATH ?? "./data/sisa.sqlite");
  mkdirSync(dirname(databasePath), { recursive: true });

  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api");
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));
  app.enableCors({ origin: ["http://localhost:3000", "http://127.0.0.1:3000"], credentials: true });
  const port = Number(process.env.PORT ?? 3001);
  await app.listen(port);
  console.log(`Sisa IT API listening on http://localhost:${port}/api`);
}

void bootstrap();
