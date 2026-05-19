import { execSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export function openInIterm(projectPath: string): void {
  const safePath = projectPath.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

  // Launch iTerm2 via open -a if not running (avoids Automation permission requirement for launching)
  let itermWasRunning = true;
  try {
    execSync('pgrep -x "iTerm2"', { stdio: "ignore" });
  } catch {
    itermWasRunning = false;
    execSync("open -a iTerm2");
    // Poll until iTerm2 process appears (max 5 seconds)
    let ready = false;
    for (let i = 0; i < 10 && !ready; i++) {
      execSync("sleep 0.5");
      try {
        execSync('pgrep -x "iTerm2"', { stdio: "ignore" });
        ready = true;
      } catch {
        // still starting
      }
    }
    // Extra pause for iTerm2's AppleScript handler to initialise
    execSync("sleep 0.5");
  }

  const script = `
tell application "iTerm2"
  activate
  set newWindow to (create window with default profile)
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
