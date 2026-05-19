import * as child_process from "child_process";
import * as fs from "fs";
import { openInIterm } from "../src/itermLauncher";

jest.mock("child_process");
jest.mock("fs");

const mockedExecSync = jest.mocked(child_process.execSync);
const mockedWriteFileSync = jest.mocked(fs.writeFileSync);
const mockedUnlinkSync = jest.mocked(fs.unlinkSync);

describe("openInIterm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("writes AppleScript containing the project path and calls osascript", () => {
    mockedExecSync.mockReturnValue(Buffer.from(""));
    mockedWriteFileSync.mockImplementation(() => {});
    mockedUnlinkSync.mockImplementation(() => {});

    openInIterm("/Users/brad/Documents/projects/myapp");

    // Verify script is written with the project path and && claude
    expect(mockedWriteFileSync).toHaveBeenCalledWith(
      expect.stringContaining("raycast-open-project"),
      expect.stringContaining("/Users/brad/Documents/projects/myapp")
    );
    expect(mockedWriteFileSync).toHaveBeenCalledWith(
      expect.stringContaining("raycast-open-project"),
      expect.stringContaining("&& claude")
    );

    // Verify osascript is called with the tmp file
    expect(mockedExecSync).toHaveBeenCalledWith(
      expect.stringMatching(/osascript ".*raycast-open-project.*\.applescript"/)
    );

    // Verify cleanup is attempted
    expect(mockedUnlinkSync).toHaveBeenCalledWith(
      expect.stringContaining("raycast-open-project")
    );
  });

  it("escapes double quotes and backslashes in project path", () => {
    mockedExecSync.mockReturnValue(Buffer.from(""));
    mockedWriteFileSync.mockImplementation(() => {});
    mockedUnlinkSync.mockImplementation(() => {});

    openInIterm('/path/with"quote\\backslash');

    // Verify the script content has escaped quotes and backslashes
    expect(mockedWriteFileSync).toHaveBeenCalledWith(
      expect.stringContaining("raycast-open-project"),
      expect.stringContaining('/path/with\\"quote\\\\backslash')
    );
  });

  it("throws when execSync fails", () => {
    mockedWriteFileSync.mockImplementation(() => {});
    mockedUnlinkSync.mockImplementation(() => {});
    mockedExecSync.mockImplementation(() => {
      throw new Error("osascript failed");
    });

    expect(() => openInIterm("/some/path")).toThrow("osascript failed");
  });

  it("cleans up temp file even when execSync fails", () => {
    mockedWriteFileSync.mockImplementation(() => {});
    mockedUnlinkSync.mockImplementation(() => {});
    mockedExecSync.mockImplementation(() => {
      throw new Error("osascript failed");
    });

    try {
      openInIterm("/some/path");
    } catch {
      // Expected to throw
    }

    // Verify cleanup is still attempted
    expect(mockedUnlinkSync).toHaveBeenCalledWith(
      expect.stringContaining("raycast-open-project")
    );
  });
});
