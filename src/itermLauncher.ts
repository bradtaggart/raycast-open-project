import { execSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export function openInIterm(projectPath: string): void {
  // Escape backslashes and double-quotes to prevent AppleScript injection
  const safePath = projectPath.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

  const script = `
tell application "iTerm2"
  activate
  set newWindow to (create window with default profile)
  tell newWindow
    tell current session
      write text "cd ${safePath} && claude"
    end tell
    set rightSession to (split vertically with default profile)
    tell rightSession
      write text "cd ${safePath}"
    end tell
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
