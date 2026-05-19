export const showToast = jest.fn();
export const Toast = {
  Style: { Failure: "failure" as const, Success: "success" as const },
};
export const useNavigation = jest.fn(() => ({ push: jest.fn(), pop: jest.fn() }));
export const Action = jest.fn();
export const Form = jest.fn();
export const List = jest.fn();
export const Icon = { Plus: "plus", Folder: "folder", Info: "info" };
export const ActionPanel = jest.fn();
