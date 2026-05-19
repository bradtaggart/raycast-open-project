import * as child_process from "child_process";
import * as fs from "fs";
import { openInIterm } from "../src/itermLauncher";

jest.mock("child_process");
jest.mock("fs");

const mockedExecSync = jest.mocked(child_process.execSync);
const mockedWriteFileSync = jest.mocked(fs.writeFileSync);

describe("openInIterm", () => {
  it("writes AppleScript containing the project path and calls osascript", () => {
    mockedExecSync.mockReturnValue(Buffer.from(""));
    mockedWriteFileSync.mockImplementation(() => {});

    openInIterm("/Users/brad/Documents/projects/myapp");

    expect(mockedWriteFileSync).toHaveBeenCalledWith(
      expect.stringContaining("raycast-open-project.applescript"),
      expect.stringContaining("/Users/brad/Documents/projects/myapp")
    );
    expect(mockedExecSync).toHaveBeenCalledWith(
      expect.stringContaining("osascript")
    );
  });

  it("throws when execSync fails", () => {
    mockedWriteFileSync.mockImplementation(() => {});
    mockedExecSync.mockImplementation(() => {
      throw new Error("osascript failed");
    });

    expect(() => openInIterm("/some/path")).toThrow("osascript failed");
  });
});
