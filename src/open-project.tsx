import { Action, ActionPanel, Icon, List, showToast, Toast, useNavigation } from "@raycast/api";
import { useEffect, useState } from "react";
import { openInIterm } from "./itermLauncher";
import { NewProjectForm } from "./NewProjectForm";
import { Project, scanProjects } from "./projectScanner";

export default function Command() {
  const [projects, setProjects] = useState<Project[]>([]);
  const { push } = useNavigation();

  useEffect(() => {
    setProjects(scanProjects());
  }, []);

  async function handleOpen(projectPath: string) {
    try {
      openInIterm(projectPath);
    } catch (err) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Could not open iTerm2",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return (
    <List>
      <List.Item
        key="__create__"
        icon={Icon.Plus}
        title="Create new project…"
        actions={
          <ActionPanel>
            <Action title="Create New Project" onAction={() => push(<NewProjectForm />)} />
          </ActionPanel>
        }
      />
      {projects.length === 0 ? (
        <List.Item
          key="__empty__"
          icon={Icon.Info}
          title="No projects found"
          subtitle="No directories found in ~/Documents/projects"
        />
      ) : (
        projects.map((project) => (
          <List.Item
            key={project.path}
            icon={Icon.Folder}
            title={project.name}
            subtitle={project.path}
            actions={
              <ActionPanel>
                <Action title="Open with Claude" onAction={() => handleOpen(project.path)} />
              </ActionPanel>
            }
          />
        ))
      )}
    </List>
  );
}
