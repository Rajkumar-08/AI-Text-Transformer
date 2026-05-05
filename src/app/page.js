"use client";
import { useState } from "react";

export default function Home() {
  function cleanOutputText(value) {
    if (!value) return "";
    return value
      .replace(/```[\s\S]*?```/g, (block) =>
        block.replace(/```/g, "").trim(),
      )
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^\s*[-*•]\s+/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  const [mode, setMode] = useState("summarize");
  const [tone, setTone] = useState("simple");
  const [target, setTarget] = useState("Tamil");
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const cleanedOutput = cleanOutputText(output);

  const MODES = [
    {
      key: "summarize",
      label: "Summarize",
    },
    {
      key: "rewrite",
      label: "Rewrite",
    },
    {
      key: "translate",
      label: "Translate",
    },
  ];
  function LoadSample() {
    setText(
      "The sun was setting behind the mountains, casting a warm orange glow across the quiet valley below",
    );
  }
  function Clear() {
    setText("");
    setOutput("");
  }

  async function Copy() {
    if (!cleanedOutput) return;
    await navigator.clipboard.writeText(cleanedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function Transform() {
    if (!text.trim()) return;
    setLoading(true);
    setOutput("");
    try {
      const response = await fetch("/api/transformer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: text,
          mode,
          tone: mode === "rewrite" ? tone : undefined,
          target: mode === "translate" ? target : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error("Request failed");
      setOutput(data.output);
    } catch (_error) {
      setOutput("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-zinc-950 text-zinc-50">
      <div className="pointer-events-none absolute inset-0">
        <div className="blob blob-one" />
        <div className="blob blob-two" />
        <div className="blob blob-three" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 py-8 md:py-14">
        <header className="animate-fade-in-up mb-8 text-center md:mb-10">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-200">
            AI Powered Transformer
          </p>
          <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
            AI Text Transformer
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-zinc-300">
            Summarize, rewrite, and translate your text with a smooth animated
            workspace.
          </p>
        </header>

        <div className="animate-fade-in-up delay-1 rounded-3xl border border-zinc-700/60 bg-zinc-900/55 p-4 shadow-2xl backdrop-blur-xl md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            {MODES.map((eachMode) => (
              <button
                key={eachMode.key}
                value={eachMode.key}
                onClick={() => setMode(eachMode.key)}
                className={[
                  "rounded-full px-4 py-2 text-sm font-medium transition duration-200",
                  mode === eachMode.key
                    ? "bg-emerald-300 text-zinc-950 shadow-lg shadow-emerald-500/20"
                    : "bg-zinc-800 text-zinc-200 hover:-translate-y-0.5 hover:bg-zinc-700",
                ].join(" ")}
              >
                {eachMode.label}
              </button>
            ))}

            <div className="ml-auto flex w-full items-center gap-2 sm:w-auto">
              <button
                onClick={LoadSample}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 transition hover:bg-zinc-800 sm:flex-none"
              >
                Load sample
              </button>
              <button
                onClick={Clear}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 transition hover:bg-zinc-800 sm:flex-none"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm text-zinc-300">Input Text</label>
                <p className="text-xs text-zinc-400">
                  {wordCount} words • {charCount} chars
                </p>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your text here…"
                className="h-56 w-full resize-none rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 text-sm text-zinc-100 outline-none transition focus:-translate-y-0.5 focus:border-emerald-300/60 md:h-64"
              />

              {mode === "rewrite" && (
                <div className="animate-fade-in-up flex items-center gap-3">
                  <span className="text-sm text-zinc-300">Tone</span>
                  <select
                    onChange={(e) => setTone(e.target.value)}
                    value={tone}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm text-zinc-100 outline-none transition focus:border-emerald-300/60"
                  >
                    <option value="simple">Simple</option>
                    <option value="professional">Professional</option>
                    <option value="friendly">Friendly</option>
                    <option value="funny">Funny</option>
                  </select>
                </div>
              )}

              {mode === "translate" && (
                <div className="animate-fade-in-up flex items-center gap-3">
                  <span className="text-sm text-zinc-300">Target</span>
                  <select
                    onChange={(e) => setTarget(e.target.value)}
                    value={target}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-sm text-zinc-100 outline-none transition focus:border-emerald-300/60"
                  >
                    <option value="Tamil">Tamil</option>
                    <option value="English">English</option>
                  </select>
                </div>
              )}

              <button
                onClick={Transform}
                disabled={loading || !text.trim()}
                className="animated-btn w-full cursor-pointer rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    Thinking
                    <span className="dot-loader">
                      <span />
                      <span />
                      <span />
                    </span>
                  </span>
                ) : (
                  "Transform"
                )}
              </button>
            </div>

            <div className="animate-fade-in-up delay-2 space-y-3">
              <label className="text-sm text-zinc-300">Output</label>
              <div
                className={[
                  "h-56 overflow-auto whitespace-pre-wrap rounded-2xl border bg-zinc-950/60 p-4 text-sm transition-all duration-300 md:h-64",
                  output
                    ? "translate-y-0 border-emerald-300/40 text-zinc-100"
                    : "border-zinc-800 text-zinc-500",
                ].join(" ")}
              >
                {loading ? (
                  <div className="space-y-3 pt-1">
                    <div className="skeleton-line w-11/12" />
                    <div className="skeleton-line w-full" />
                    <div className="skeleton-line w-10/12" />
                    <div className="skeleton-line w-9/12" />
                    <div className="skeleton-line w-8/12" />
                  </div>
                ) : (
                  cleanedOutput || "Your transformed text will appear here."
                )}
              </div>
              <button
                onClick={Copy}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!cleanedOutput}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
              <p className="text-xs text-zinc-500 transition">
                Tip: Use &quot;Load sample&quot; for quick demos.
              </p>
            </div>
          </div>

          <div className="animate-fade-in-up delay-3 mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-zinc-800/80 bg-zinc-950/40 p-3 text-center">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-zinc-500">Mode</p>
              <p className="text-sm font-medium text-zinc-200">{mode}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-zinc-500">Input</p>
              <p className="text-sm font-medium text-zinc-200">{wordCount} words</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-zinc-500">State</p>
              <p className="text-sm font-medium text-zinc-200">
                {loading ? "Processing" : "Ready"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
