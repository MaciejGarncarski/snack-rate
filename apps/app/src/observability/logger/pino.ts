import pino from "pino";

const isTest = process.env.VITEST === "true" || process.env.NODE_ENV === "test";
const usePretty = process.env.NODE_ENV !== "production" && !isTest;

// pnpm pipes development output, so enable pretty logging independently of TTY detection.
export const pinoLogger = usePretty
  ? pino(
      { level: process.env.OBSERVABILITY_LOG_LEVEL || "info" },
      (await import("pino-pretty")).default({
        colorize: true,
        translateTime: "SYS:standard",
      }),
    )
  : pino({
      level: process.env.OBSERVABILITY_LOG_LEVEL || "info",
    });
