const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const backendDir = path.join(rootDir, "backend");
const isWin = process.platform === "win32";

const venvPython = isWin
  ? path.join(backendDir, ".venv", "Scripts", "python.exe")
  : path.join(backendDir, ".venv", "bin", "python");

const pythonExe = fs.existsSync(venvPython)
  ? venvPython
  : isWin
    ? "python"
    : "python3";

const proc = spawn(
  pythonExe,
  ["-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
  {
    cwd: backendDir,
    stdio: "inherit",
    shell: false,
  }
);

proc.on("exit", (code) => {
  process.exit(code ?? 0);
});

process.on("SIGINT", () => {
  proc.kill("SIGINT");
});

process.on("SIGTERM", () => {
  proc.kill("SIGTERM");
});
