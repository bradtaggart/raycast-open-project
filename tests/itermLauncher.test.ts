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

  it("writes AppleScript containing the project path and calls osascript when iTerm2 is already running", () => {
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

  it("throws when osascript execution fails", () => {
    let callCount = 0;
    mockedExecSync.mockImplementation(() => {
      callCount++;
      // pgrep succeeds (iTerm2 is running), but osascript fails
      if (callCount === 2) throw new Error("osascript failed"); // 2nd call is osascript
      return Buffer.from("");
    });
    mockedWriteFileSync.mockImplementation(() => {});
    mockedUnlinkSync.mockImplementation(() => {});

    expect(() => openInIterm("/some/path")).toThrow("osascript failed");
  });

  it("cleans up temp file even when osascript fails", () => {
    let callCount = 0;
    mockedExecSync.mockImplementation(() => {
      callCount++;
      // pgrep succeeds, but osascript fails
      if (callCount === 2) throw new Error("osascript failed");
      return Buffer.from("");
    });
    mockedWriteFileSync.mockImplementation(() => {});
    mockedUnlinkSync.mockImplementation(() => {});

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

  it("launches iTerm2 when not running then opens the project", () => {
    let callCount = 0;
    mockedExecSync.mockImplementation(() => {
      callCount++;
      // First call is pgrep — simulate iTerm2 not running
      if (callCount === 1) throw new Error("not found");
      // All subsequent calls (open, sleep, pgrep poll, sleep, osascript) succeed
      return Buffer.from("");
    });
    mockedWriteFileSync.mockImplementation(() => {});
    mockedUnlinkSync.mockImplementation(() => {});

    openInIterm("/Users/brad/Documents/projects/myapp");

    // Should have called execSync more than twice (pgrep + open + sleep + pgrep + sleep + osascript)
    expect(mockedExecSync.mock.calls.length).toBeGreaterThan(2);
    // osascript should still be called
    const calls = mockedExecSync.mock.calls.map((c) => String(c[0]));
    expect(calls.some((c) => c.includes("osascript"))).toBe(true);
    expect(calls.some((c) => c.includes("open -a iTerm2"))).toBe(true);
  });
});
