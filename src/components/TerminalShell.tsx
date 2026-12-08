import { useRef, useState, type FormEvent } from "react";
import { FLAGSHIP_PROJECTS, SOCIAL_LINKS, type Locale } from "../data/projects";
import { getCopy } from "../i18n/translations";

interface TerminalShellProps {
  locale: Locale;
  onTrackClick: (linkId: string) => void;
}

interface LogItem {
  id: number;
  kind: "sys" | "cmd" | "force";
  text: string;
}

const PRESETS = ["help", "whoami", "projects", "force", "github", "clear"] as const;

export function TerminalShell({ locale, onTrackClick }: TerminalShellProps) {
  const copy = getCopy(locale).shell;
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
      { kind: "cmd", text: `jeremy@nantong:~$ ${trimmed}` },
    ];

    if (cmd === "help") {
      output.push({ kind: "sys", text: copy.helpText });
    } else if (cmd === "whoami") {
      output.push({ kind: "sys", text: copy.whoamiText });
    } else if (cmd === "projects" || cmd === "ls") {
      output.push({ kind: "sys", text: copy.projectsText });
    } else if (cmd === "force") {
      output.push({ kind: "force", text: copy.forceText });
    } else if (cmd === "github") {
      const gh = SOCIAL_LINKS[0];
      onTrackClick(gh.id);
      window.open(gh.url, "_blank", "noopener,noreferrer");
      output.push({ kind: "sys", text: `${copy.openingPrefix}${gh.url}` });
    } else if (cmd === "open") {
      const targetProject = FLAGSHIP_PROJECTS.find((p) => p.id === arg);
      if (targetProject?.liveUrl) {
        onTrackClick(targetProject.id);
        window.open(targetProject.liveUrl, "_blank", "noopener,noreferrer");
        output.push({ kind: "sys", text: `${copy.openingPrefix}${targetProject.liveUrl}` });
      } else if (arg === "github") {
        const gh = SOCIAL_LINKS[0];
        onTrackClick(gh.id);
        window.open(gh.url, "_blank", "noopener,noreferrer");
        output.push({ kind: "sys", text: `${copy.openingPrefix}${gh.url}` });
      } else {
        output.push({ kind: "sys", text: copy.openUsage });
      }
    } else {
      output.push({ kind: "sys", text: `${copy.notFound}: ${cmd}${copy.tryHelp}` });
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
        <span>{copy.header}</span>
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

      <div className="crt-shell-log" ref={logBoxRef} role="log" aria-live="polite">
        <div className="crt-log-line is-sys">{copy.welcome}</div>
        {logs.map((entry) => (
          <div key={entry.id} className={`crt-log-line is-${entry.kind}`}>
            {entry.text}
          </div>
        ))}
      </div>

      <form className="crt-shell-form" onSubmit={handleSubmit}>
        <label htmlFor="terminal-command-input" className="crt-prompt">
          jeremy@nantong:~$
        </label>
        <input
          id="terminal-command-input"
          type="text"
          className="crt-shell-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={copy.placeholder}
          autoComplete="off"
          spellCheck={false}
        />
      </form>
    </section>
  );
}
