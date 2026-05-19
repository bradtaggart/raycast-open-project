import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { scanProjects, Project } from "../src/projectScanner";

jest.mock("fs");
const mockedFs = jest.mocked(fs);

describe("scanProjects", () => {
  const projectsDir = path.join(os.homedir(), "Documents", "projects");

  it("returns sorted list of directories", () => {
    mockedFs.existsSync.mockReturnValue(true);
    mockedFs.readdirSync.mockReturnValue(["zebra", "alpha", "beta"] as any);
    mockedFs.lstatSync.mockReturnValue({ isDirectory: () => true } as any);

    const result = scanProjects();

    expect(result).toEqual([
      { name: "alpha", path: path.join(projectsDir, "alpha") },
      { name: "beta",  path: path.join(projectsDir, "beta") },
      { name: "zebra", path: path.join(projectsDir, "zebra") },
    ]);
  });

  it("filters out non-directories", () => {
    mockedFs.existsSync.mockReturnValue(true);
    mockedFs.readdirSync.mockReturnValue(["project", "README.md"] as any);
    mockedFs.lstatSync
      .mockReturnValueOnce({ isDirectory: () => true } as any)
      .mockReturnValueOnce({ isDirectory: () => false } as any);

    const result = scanProjects();

    expect(result.map((p: Project) => p.name)).toEqual(["project"]);
  });

  it("returns empty array when projects dir does not exist", () => {
    mockedFs.existsSync.mockReturnValue(false);

    const result = scanProjects();

    expect(result).toEqual([]);
  });

  it("returns empty array when projects dir is empty", () => {
    mockedFs.existsSync.mockReturnValue(true);
    mockedFs.readdirSync.mockReturnValue([] as any);

    const result = scanProjects();

    expect(result).toEqual([]);
  });
});
