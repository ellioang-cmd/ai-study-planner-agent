
import { NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { timingSafeEqual } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const execute = promisify(execFile);

const approvedPackages = {
  graphql: ["graphql", "@apollo/server"],
  postgres: ["pg"],
  express: ["express"],
};

let installationRunning = false;

function validToken(received) {
  const expected = process.env.LOCAL_SETUP_TOKEN;

  if (!expected || typeof received !== "string") {
    return false;
  }

  const a = Buffer.from(received);
  const b = Buffer.from(expected);

  return a.length === b.length && timingSafeEqual(a, b);
}

async function runNpm(args, directory) {
  const npmCli = process.platform === "win32"
    ? path.join(
        path.dirname(process.execPath),
        "node_modules",
        "npm",
        "bin",
        "npm-cli.js"
      )
    : null;

  return execute(
    npmCli ? process.execPath : "npm",
    npmCli ? [npmCli, ...args] : args,

{
  cwd: directory,
  shell: false,
  timeout: 180000,
  maxBuffer: 1024 * 1024,
  env: Object.fromEntries(
    Object.entries(process.env).filter(([key]) =>
      [
        "PATH",
        "SYSTEMROOT",
        "WINDIR",
        "TEMP",
        "TMP",
        "USERPROFILE",
        "HOME",
        "APPDATA",
        "LOCALAPPDATA",
        "COMSPEC",
        "PATHEXT",
        "PROGRAMFILES",
        "PROGRAMFILES(X86)"
      ].includes(key.toUpperCase())
    )
  ),
}

  );
}

export async function POST(request) {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.VERCEL ||
    process.env.ENABLE_LOCAL_SETUP !== "true"
  ) {
    return NextResponse.json(
      { error: "Local software execution is disabled." },
      { status: 403 }
    );
  }

  const allowedOrigins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ];

  if (!allowedOrigins.includes(request.headers.get("origin"))) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }

  if (!validToken(request.headers.get("x-local-setup-token"))) {
    return NextResponse.json(
      { error: "Invalid local security key." },
      { status: 401 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }

  if (
    body?.aiPermission !== "Allowed" ||
    body?.permissionConfirmed !== true ||
    body?.approved !== true
  ) {
    return NextResponse.json(
      { error: "Permission and installation approval are required." },
      { status: 403 }
    );
  }

  const setup = body.setup;

  if (
    typeof setup !== "string" ||
    !Object.hasOwn(approvedPackages, setup)
  ) {
    return NextResponse.json(
      { error: "Unsupported software setup." },
      { status: 400 }
    );
  }

  if (installationRunning) {
    return NextResponse.json(
      { error: "Another installation is already running." },
      { status: 409 }
    );
  }

  installationRunning = true;

  const activity = [];
  const installedPackages = [];
  const started = Date.now();

  function log(agent, message) {
    activity.push({
      agent,
      message,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const packages = approvedPackages[setup];

    log(
      "Permission Agent",
      "Local authorization and user confirmation received."
    );

    log(
      "Validation Agent",
      "Package allowlist validation passed."
    );

    const workspace = path.join(
      process.cwd(),
      "agent-workspace"
    );

    await fs.mkdir(workspace, { recursive: true });

    const directory = await fs.mkdtemp(
      path.join(workspace, `${setup}-`)
    );

    log(
      "Execution Agent",
      "Created a separate project workspace."
    );

    await runNpm(["init", "-y"], directory);

    log(
      "Execution Agent",
      `Installing ${packages.join(", ")}`
    );

    const result = await runNpm(
      ["install", "--ignore-scripts", ...packages],
      directory
    );

    for (const packageName of packages) {
      const packageFile = path.join(
        directory,
        "node_modules",
        packageName,
        "package.json"
      );

      const packageData = JSON.parse(
        await fs.readFile(packageFile, "utf8")
      );

      installedPackages.push({
        name: packageName,
        version: packageData.version,
      });

      log(
        "Verification Agent",
        `${packageName} v${packageData.version} verified.`
      );
    }

    await runNpm(["ls", "--depth=0"], directory);

    log(
      "Presenter Agent",
      "Software installation completed successfully."
    );

    return NextResponse.json({
      success: true,
      status: "Completed",
      installedPackages,
      directory: path.relative(process.cwd(), directory),
      durationSeconds: Number(
        ((Date.now() - started) / 1000).toFixed(2)
      ),
      output: result.stdout,
      activity,
    });

  } catch (error) {
    log(
      "Error Handler",
      "Installation or verification failed."
    );

    return NextResponse.json(
      {
        success: false,
        status: "Failed",
        error: "Software installation or verification failed.",
        activity,
      },
      { status: 500 }
    );

  } finally {
    installationRunning = false;
  }
}
