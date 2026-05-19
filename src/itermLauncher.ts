import { execSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export function openInIterm(projectPath: string): void {
  // Escape backslashes and double-quotes to prevent AppleScript injection
  const safePath = projectPath.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

  const script = `
set itermWasRunning to (application "iTerm2" is running)
tell application "iTerm2"
  activate
end tell
if not itermWasRunning then
  delay 1
end if
tell application "iTerm2"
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
      // Ignore cleanup errors
    }
  }
}
