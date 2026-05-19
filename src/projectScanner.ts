import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export interface Project {
  name: string;
  path: string;
}

const PROJECTS_DIR = path.join(os.homedir(), "Documents", "projects");

export function scanProjects(): Project[] {
  if (!fs.existsSync(PROJECTS_DIR)) return [];

  return (fs.readdirSync(PROJECTS_DIR) as string[])
    .filter((name) => fs.statSync(path.join(PROJECTS_DIR, name)).isDirectory())
    .sort()
    .map((name) => ({ name, path: path.join(PROJECTS_DIR, name) }));
}
