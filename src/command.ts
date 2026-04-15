import { spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import {
  command,
  number,
  option,
  optional,
  restPositionals,
  string,
} from "cmd-ts";
import pkg from "../package.json" with { type: "json" };

const VERSION = pkg.version;

/** 128 + SIGINT / SIGTERM */
const EXIT_INTERRUPTED = 130;
const EXIT_TERMINATED = 143;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function runChild(argv: string[]): Promise<number | null> {
  const cmd = argv[0];
  if (cmd === undefined) throw new Error("runChild: empty argv");
  const args = argv.slice(1);
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { stdio: "inherit" });
    child.on("close", (code, signal) => {
      resolve(signal ? null : code);
    });
    child.on("error", (err: Error) => {
      console.error(err);
      resolve(1);
    });
  });
}

function validateArgs(
  attempts: number | undefined,
  interval: number,
  childArgv: string[],
): string | null {
  if (childArgv.length === 0) {
    return "error: missing command — pass a command to run (after `--` if it includes flags).";
  }
  if (attempts !== undefined && (!Number.isInteger(attempts) || attempts < 1)) {
    return "error: --attempts must be a positive integer.";
  }
  if (!Number.isFinite(interval) || interval < 0) {
    return "error: --interval must be a non-negative number.";
  }
  return null;
}

async function runUntilSuccess(options: {
  attempts: number | undefined;
  intervalMs: number;
  childArgv: string[];
}): Promise<never> {
  const { attempts, intervalMs, childArgv } = options;

  let shuttingDown = false;
  const quit = (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;
    process.exit(signal === "SIGINT" ? EXIT_INTERRUPTED : EXIT_TERMINATED);
  };
  process.once("SIGINT", () => quit("SIGINT"));
  process.once("SIGTERM", () => quit("SIGTERM"));

  let attempt = 0;
  let lastCode: number | null = 1;

  for (;;) {
    attempt += 1;
    const code = await runChild(childArgv);
    lastCode = code;

    if (code === 0) process.exit(0);

    if (attempts !== undefined && attempt >= attempts) {
      process.exit(lastCode === null ? 1 : lastCode);
    }

    await delay(intervalMs);
  }
}

export const cli = command({
  name: "run-until-success",
  description:
    "Run a command repeatedly until it exits with status 0. Put the command after `--` when it includes flags.",
  version: VERSION,
  args: {
    attempts: option({
      type: optional(number),
      long: "attempts",
      description:
        "Maximum number of attempts, including the first (default: unlimited)",
    }),
    interval: option({
      type: number,
      long: "interval",
      short: "i",
      description:
        "Milliseconds to wait after a failed attempt before retrying",
      defaultValue: () => 1000,
    }),
    command: restPositionals({
      type: string,
      displayName: "command",
      description: "Command and arguments to run",
    }),
  },
  examples: [
    {
      description: "Retry until a flaky request succeeds",
      command:
        "run-until-success --interval 2000 -- curl -f https://example.com",
    },
    {
      description: "At most 5 attempts",
      command: "run-until-success --attempts 5 -- npm test",
    },
  ],
  handler: async ({ attempts, interval, command: childArgv }) => {
    const err = validateArgs(attempts, interval, childArgv);
    if (err !== null) {
      console.error(err);
      process.exit(1);
    }
    await runUntilSuccess({
      attempts,
      intervalMs: interval,
      childArgv,
    });
  },
});
