import { Action, ActionPanel, Form, showToast, Toast, useNavigation } from "@raycast/api";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { openInIterm } from "./itermLauncher";

const PROJECTS_DIR = path.join(os.homedir(), "Documents", "projects");

interface FormValues {
  name: string;
}

export function NewProjectForm() {
  const { pop } = useNavigation();

  async function handleSubmit(values: FormValues) {
    const name = values.name.trim();
    if (!name) {
      await showToast({ style: Toast.Style.Failure, title: "Name is required" });
      return;
    }

    const projectPath = path.join(PROJECTS_DIR, name);
    if (fs.existsSync(projectPath)) {
      await showToast({
        style: Toast.Style.Failure,
        title: `A project named "${name}" already exists`,
      });
      return;
    }

    fs.mkdirSync(projectPath, { recursive: true });
    try {
      openInIterm(projectPath);
      await pop();
    } catch {
      fs.rmSync(projectPath, { recursive: true, force: true });
      await showToast({
        style: Toast.Style.Failure,
        title: "Could not open iTerm2 — is it installed?",
      });
    }
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Create & Open" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField id="name" title="Project Name" placeholder="my-new-project" autoFocus />
    </Form>
  );
}
