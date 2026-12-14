
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

const workspace = path.join(
  projectRoot,
  "agent-workspace"
);

const approvedPackages = {
  graphql: ["graphql", "@apollo/server"],
  postgres: ["pg"],
  express: ["express"],
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function log(agent, message) {
  console.log(`[${agent}] ${message}`);
}

function runNpm(args, directory) {
  const npmCli = process.platform === "win32"
    ? path.join(
        path.dirname(process.execPath),
        "node_modules",
        "npm",
        "bin",
        "npm-cli.js"
      )
    : null;

  if (npmCli && !fs.existsSync(npmCli)) {
    throw new Error("npm CLI could not be located.");
  }

  const result = spawnSync(
    npmCli ? process.execPath : "npm",
    npmCli ? [npmCli, ...args] : args,
    {
      cwd: directory,
      shell: false,
      stdio: "inherit",
      timeout: 180000,
    }
  );

  if (result.error || result.status !== 0) {
    throw new Error("npm command failed.");
  }
}

async function main() {
  try {
    console.log("\n====================================");
    console.log(" AI ACADEMIC SOFTWARE SETUP AGENT");
    console.log("====================================\n");

    log("Planning Agent", "Available software setups:");

    console.log("1. GraphQL and Apollo Server");
    console.log("2. PostgreSQL Node.js driver");
    console.log("3. Express.js");

    const selection = (
      await rl.question("\nSelect a setup (1-3): ")
    ).trim();

    const choices = {
      "1": "graphql",
      "2": "postgres",
      "3": "express",
    };

    const setup = choices[selection];

    if (!setup) {
      log("Validation Agent", "Invalid selection.");
      return;
    }

    const packages = approvedPackages[setup];

    log(
      "Planning Agent",
      `Required packages: ${packages.join(", ")}`
    );

    const permission = await rl.question(
      "\nDo your assignment instructions explicitly permit AI-assisted software setup? (yes/no): "
    );

    if (permission.trim().toLowerCase() !== "yes") {
      log(
        "Permission Agent",
        "Installation blocked. Permission not confirmed."
      );
      return;
    }

    fs.mkdirSync(workspace, { recursive: true });

    const directory = fs.mkdtempSync(
      path.join(workspace, `${setup}-`)
    );

    log("Planning Agent", `Project folder: ${directory}`);

    console.log(
      `\nProposed command: npm install --ignore-scripts ${packages.join(" ")}`
    );

    const approval = await rl.question(
      "\nApprove installation? (yes/no): "
    );

    if (approval.trim().toLowerCase() !== "yes") {
      log("Execution Agent", "Installation cancelled.");
      return;
    }

    log("Execution Agent", "Initializing project...");

    runNpm(["init", "-y"], directory);

    log("Execution Agent", "Installing dependencies...");

    runNpm(
      ["install", "--ignore-scripts", ...packages],
      directory
    );

    log("Verification Agent", "Checking installed packages...");

    for (const packageName of packages) {
      const packageFile = path.join(
        directory,
        "node_modules",
        packageName,
        "package.json"
      );

      if (!fs.existsSync(packageFile)) {
        throw new Error(
          `Verification failed for ${packageName}`
        );
      }

      const packageData = JSON.parse(
        fs.readFileSync(packageFile, "utf8")
      );

      log(
        "Verification Agent",
        `${packageName} v${packageData.version} verified.`
      );
    }

    runNpm(["ls", "--depth=0"], directory);

    log("Presenter Agent", "Software setup completed successfully.");

    console.log("\nProject location:");
    console.log(directory);

    console.log("\n====================================");
    console.log(" INSTALLATION SUCCESSFUL");
    console.log("====================================\n");

  } catch (error) {
    log("Error Handler", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
}

main();
