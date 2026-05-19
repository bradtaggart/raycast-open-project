import { execSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export function openInIterm(projectPath: string): void {
  const script = `
tell application "iTerm2"
  activate
  set newWindow to (create window with default profile)
  tell newWindow
    tell current session
      write text "cd ${projectPath} && claude"
    end tell
    set rightSession to (split vertically with default profile)
    tell rightSession
      write text "cd ${projectPath}"
    end tell
  end tell
end tell
`;

  const tmpFile = path.join(os.tmpdir(), "raycast-open-project.applescript");
  fs.writeFileSync(tmpFile, script);
  execSync(`osascript "${tmpFile}"`);
}
