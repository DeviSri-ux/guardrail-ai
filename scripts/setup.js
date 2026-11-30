const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const backendDir = path.join(rootDir, "backend");
const frontendDir = path.join(rootDir, "frontend");
const venvDir = path.join(backendDir, ".venv");
const isWin = process.platform === "win32";

function run(cmd, cwd = rootDir) {
  console.log(`\n> ${cmd} (in ${path.relative(rootDir, cwd) || "."})`);
  execSync(cmd, { cwd, stdio: "inherit" });
}

function findPython() {
  const candidates = isWin ? ["python", "py -3"] : ["python3", "python"];
  for (const cmd of candidates) {
    try {
      execSync(`${cmd} --version`, { stdio: "ignore" });
      return cmd;
    } catch {
      // try next
    }
  }
  throw new Error("Python 3.11+ was not found on PATH. Please install Python 3.11+.");
}

function ensureEnvFile(filePath, defaultContent) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, defaultContent, "utf8");
    console.log(`Created ${path.relative(rootDir, filePath)}`);
  } else {
    console.log(`Kept existing ${path.relative(rootDir, filePath)}`);
  }
}

function main() {
  console.log("=== GuardRail AI Automated Setup ===");

  if (!fs.existsSync(path.join(rootDir, "node_modules"))) {
    run("npm install", rootDir);
  }

  const pyCmd = findPython();
  if (!fs.existsSync(venvDir)) {
    console.log("Creating Python virtual environment in backend/.venv ...");
    run(`${pyCmd} -m venv .venv`, backendDir);
  } else {
    console.log("Python virtual environment already exists in backend/.venv");
  }

  const venvPython = isWin
    ? path.join(venvDir, "Scripts", "python.exe")
    : path.join(venvDir, "bin", "python");

  run(`"${venvPython}" -m pip install --upgrade pip`, backendDir);
  run(`"${venvPython}" -m pip install -r requirements.txt`, backendDir);

  run("npm install", frontendDir);

  ensureEnvFile(
    path.join(backendDir, ".env"),
    [
      "# GuardRail AI Backend Environment",
      "PORT=8000",
      "GEMINI_API_KEY=",
      "GEMINI_MODEL=gemini-2.5-flash",
      "SUPABASE_URL=",
      "SUPABASE_SERVICE_ROLE_KEY=",
      "CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000",
      ""
    ].join("\n")
  );

  ensureEnvFile(
    path.join(frontendDir, ".env.local"),
    [
      "# GuardRail AI Frontend Environment",
      "NEXT_PUBLIC_API_URL=http://localhost:8000",
      "NEXT_PUBLIC_SUPABASE_URL=",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY=",
      ""
    ].join("\n")
  );

  console.log("\n=== Setup complete! Run `npm run dev` to launch GuardRail AI. ===");
}

main();
