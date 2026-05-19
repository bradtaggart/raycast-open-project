import { execSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export function openInIterm(projectPath: string): void {
  const safePath = projectPath.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

  // Launch iTerm2 via bundle ID if not running (avoids Automation permission requirement)
  let itermWasRunning = true;
  try {
    execSync('pgrep -x "iTerm2"', { stdio: "ignore" });
  } catch {
    itermWasRunning = false;
    execSync("open -b com.googlecode.iterm2");
  }

  // Poll until iTerm2 is actually responding to AppleScript (process running ≠ AppleScript ready)
  let ready = false;
  for (let i = 0; i < 20 && !ready; i++) {
    execSync("sleep 0.5");
    try {
      execSync(`osascript -e 'tell application "iTerm2" to get name'`, { stdio: "ignore" });
      ready = true;
    } catch {
      // not ready yet
    }
  }

  // Cold start: iTerm2 already opened one default window — reuse it instead of creating a second
  const windowSetup = itermWasRunning
    ? `set newWindow to (create window with default profile)`
    : `set newWindow to current window`;

  const script = `
tell application "iTerm2"
  activate
  ${windowSetup}
  tell current session of newWindow
    write text "cd ${safePath} && claude"
    set rightSession to (split vertically with default profile)
  end tell
  tell rightSession
    write text "cd ${safePath}"
  end tell
end tell
`;

  const tmpFile = path.join(os.tmpdir(), `raycast-open-project-${Date.now()}.applescript`);
  fs.writeFileSync(tmpFile, script);
  try {
    execSync(`osascript "${tmpFile}"`);
  } finally {
    try {
      fs.unlinkSync(tmpFile);
    } catch {
      // ignore cleanup errors
    }
  }
}
