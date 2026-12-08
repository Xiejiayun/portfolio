import { useRef, useState, type FormEvent } from "react";
import { FLAGSHIP_PROJECTS, SOCIAL_LINKS } from "../data/projects";

interface TerminalShellProps {
  onTrackClick: (linkId: string) => void;
}

interface LogItem {
  id: number;
  kind: "sys" | "cmd" | "force";
  text: string;
}

const PRESETS = ["help", "whoami", "projects", "force", "clear"] as const;

export function TerminalShell({ onTrackClick }: TerminalShellProps) {
  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<LogItem[]>([]);
  const nextId = useRef(1);
  const logBoxRef = useRef<HTMLDivElement>(null);

  function pushLogs(entries: Array<{ kind: LogItem["kind"]; text: string }>) {
    setLogs((prev) => [
      ...prev,
      ...entries.map((entry) => ({ id: nextId.current++, ...entry })),
    ]);
    requestAnimationFrame(() => {
      if (logBoxRef.current) {
        logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
      }
    });
  }

  function runCommand(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const parts = trimmed.toLowerCase().split(/\s+/);
    const cmd = parts[0];
    const arg = parts[1];

    if (cmd === "clear") {
      setLogs([]);
      return;
    }

    const output: Array<{ kind: LogItem["kind"]; text: string }> = [
      { kind: "cmd", text: `$ ${trimmed}` },
    ];

    if (cmd === "help") {
      output.push({
        kind: "sys",
        text: "Commands:\n  whoami          Show profile\n  projects        List live apps\n  open <name>     Launch loomind | sticker | games | github\n  force           Star Wars transmission\n  clear           Clear output",
      });
    } else if (cmd === "whoami") {
      output.push({
        kind: "sys",
        text: "Jeremy Xie · Nantong, China\nAI Agent Engineer (former Backend Developer: Java, Python, TypeScript, C#)\nhttps://github.com/Xiejiayun",
      });
    } else if (cmd === "projects" || cmd === "ls") {
      output.push({
        kind: "sys",
        text: "01  Loomind          https://loomind.jeremyxie.com\n02  StickerJam       https://sticker.jeremyxie.com\n03  3D Game Center   https://game.jeremyxie.com",
      });
    } else if (cmd === "force") {
      output.push({
        kind: "force",
        text: '"Do. Or do not. There is no try." — Master Yoda',
      });
    } else if (cmd === "github") {
      const gh = SOCIAL_LINKS[0];
      onTrackClick(gh.id);
      window.open(gh.url, "_blank", "noopener,noreferrer");
      output.push({ kind: "sys", text: `Opening ${gh.url}` });
    } else if (cmd === "open") {
      const targetProject = FLAGSHIP_PROJECTS.find((p) => p.id === arg);
      if (targetProject) {
        onTrackClick(targetProject.id);
        window.open(targetProject.liveUrl, "_blank", "noopener,noreferrer");
        output.push({ kind: "sys", text: `Opening ${targetProject.liveUrl}` });
      } else if (arg === "github") {
        const gh = SOCIAL_LINKS[0];
        onTrackClick(gh.id);
        window.open(gh.url, "_blank", "noopener,noreferrer");
        output.push({ kind: "sys", text: `Opening ${gh.url}` });
      } else {
        output.push({ kind: "sys", text: "Usage: open <loomind | sticker | games | github>" });
      }
    } else {
      output.push({ kind: "sys", text: `command not found: ${cmd}. Type 'help'.` });
    }

    pushLogs(output);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runCommand(input);
    setInput("");
  }

  return (
    <section className="crt-panel crt-shell" aria-label="Interactive terminal">
      <div className="crt-shell-head">
        <span>SHELL</span>
        <div className="crt-quick-cmds">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="crt-quick-chip"
              onClick={() => runCommand(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {logs.length > 0 && (
        <div className="crt-shell-log" ref={logBoxRef} role="log" aria-live="polite">
          {logs.map((entry) => (
            <div key={entry.id} className={`crt-log-line is-${entry.kind}`}>
              {entry.text}
            </div>
          ))}
        </div>
      )}

      <form className="crt-shell-form" onSubmit={handleSubmit}>
        <label htmlFor="terminal-command-input" className="crt-prompt">
          $
        </label>
        <input
          id="terminal-command-input"
          type="text"
          className="crt-shell-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type 'help' or 'open loomind'..."
          autoComplete="off"
          spellCheck={false}
        />
      </form>
    </section>
  );
}
