import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export interface Project {
  name: string;
  path: string;
}

const PROJECTS_DIR = path.join(os.homedir(), "Documents", "projects");

export function scanProjects(dir = PROJECTS_DIR): Project[] {
  if (!fs.existsSync(dir)) return [];

  return (fs.readdirSync(dir))
    .filter((name) => {
      try {
        return fs.lstatSync(path.join(dir, name)).isDirectory();
      } catch {
        return false;
      }
    })
    .sort()
    .map((name) => ({ name, path: path.join(dir, name) }));
}
