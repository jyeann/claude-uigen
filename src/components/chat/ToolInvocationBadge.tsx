import { Loader2 } from "lucide-react";

interface ToolInvocationData {
  toolName: string;
  state: "call" | "partial-call" | "result";
  result?: unknown;
  args: Record<string, unknown>;
}

export function getToolLabel(toolName: string, args: Record<string, unknown>): string {
  const filename =
    typeof args.path === "string" && args.path.length > 0
      ? args.path.split("/").filter(Boolean).pop() ?? args.path
      : undefined;

  if (toolName === "str_replace_editor") {
    switch (args.command) {
      case "view":      return filename ? `Reading ${filename}`  : "Reading file";
      case "create":    return filename ? `Creating ${filename}` : "Creating file";
      case "str_replace":
      case "insert":    return filename ? `Editing ${filename}`  : "Editing file";
      case "undo_edit": return "Undoing edit";
    }
  }

  if (toolName === "file_manager") {
    switch (args.command) {
      case "rename": return filename ? `Renaming ${filename}` : "Renaming file";
      case "delete": return filename ? `Deleting ${filename}` : "Deleting file";
    }
  }

  return "Working...";
}

export function ToolInvocationBadge({ tool }: { tool: ToolInvocationData }) {
  const label = getToolLabel(tool.toolName, tool.args);
  const isDone = tool.state === "result" && tool.result != null;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-800 rounded-lg text-xs font-mono border border-neutral-700">
      {isDone ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-neutral-300">{label}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-400" />
          <span className="text-neutral-300">{label}</span>
        </>
      )}
    </div>
  );
}
