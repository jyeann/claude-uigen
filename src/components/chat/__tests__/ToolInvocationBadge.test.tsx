import { afterEach, describe, expect, test } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { getToolLabel, ToolInvocationBadge } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

describe("getToolLabel", () => {
  test("str_replace_editor view returns Reading filename", () => {
    expect(getToolLabel("str_replace_editor", { command: "view", path: "/Card.jsx" })).toBe("Reading Card.jsx");
  });

  test("str_replace_editor create returns Creating filename", () => {
    expect(getToolLabel("str_replace_editor", { command: "create", path: "/Button.tsx" })).toBe("Creating Button.tsx");
  });

  test("str_replace_editor str_replace returns Editing filename", () => {
    expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/App.jsx" })).toBe("Editing App.jsx");
  });

  test("str_replace_editor insert returns Editing filename", () => {
    expect(getToolLabel("str_replace_editor", { command: "insert", path: "/App.jsx" })).toBe("Editing App.jsx");
  });

  test("str_replace_editor undo_edit returns Undoing edit (no filename)", () => {
    expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })).toBe("Undoing edit");
  });

  test("file_manager rename returns Renaming filename", () => {
    expect(getToolLabel("file_manager", { command: "rename", path: "/old.jsx" })).toBe("Renaming old.jsx");
  });

  test("file_manager delete returns Deleting filename", () => {
    expect(getToolLabel("file_manager", { command: "delete", path: "/Card.jsx" })).toBe("Deleting Card.jsx");
  });

  test("extracts basename from nested path", () => {
    expect(getToolLabel("str_replace_editor", { command: "view", path: "/components/ui/Button.tsx" })).toBe("Reading Button.tsx");
  });

  test("missing path falls back to generic label", () => {
    expect(getToolLabel("str_replace_editor", { command: "create" })).toBe("Creating file");
  });

  test("empty path falls back to generic label", () => {
    expect(getToolLabel("str_replace_editor", { command: "create", path: "" })).toBe("Creating file");
  });

  test("unknown toolName returns Working...", () => {
    expect(getToolLabel("unknown_tool", {})).toBe("Working...");
  });
});

describe("ToolInvocationBadge", () => {
  test("shows spinner and label when state is call", () => {
    const { container } = render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", state: "call", args: { command: "create", path: "/Foo.tsx" } }}
      />
    );
    expect(screen.getByText("Creating Foo.tsx")).toBeDefined();
    expect(container.querySelector(".animate-spin")).not.toBeNull();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });

  test("shows spinner when state is result but result is null", () => {
    const { container } = render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", state: "result", result: null, args: { command: "view", path: "/X.tsx" } }}
      />
    );
    expect(container.querySelector(".animate-spin")).not.toBeNull();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });

  test("shows green dot and label when state is result with truthy result", () => {
    const { container } = render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", state: "result", result: "Success", args: { command: "create", path: "/Card.jsx" } }}
      />
    );
    expect(screen.getByText("Creating Card.jsx")).toBeDefined();
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
    expect(container.querySelector(".animate-spin")).toBeNull();
  });

  test("file_manager delete done shows green dot and Deleting label", () => {
    const { container } = render(
      <ToolInvocationBadge
        tool={{ toolName: "file_manager", state: "result", result: { success: true }, args: { command: "delete", path: "/old.jsx" } }}
      />
    );
    expect(screen.getByText("Deleting old.jsx")).toBeDefined();
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  });

  test("undo_edit shows Undoing edit with no filename", () => {
    render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", state: "call", args: { command: "undo_edit" } }}
      />
    );
    expect(screen.getByText("Undoing edit")).toBeDefined();
  });

  test("unknown tool shows Working...", () => {
    render(
      <ToolInvocationBadge
        tool={{ toolName: "something_else", state: "call", args: {} }}
      />
    );
    expect(screen.getByText("Working...")).toBeDefined();
  });
});
