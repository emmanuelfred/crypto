import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MessageCircle, Send, X } from "lucide-react";
import { GREETING, NO_MATCH, TOPICS, findAnswer } from "./answers";

// A small help bot on every page. Answers are written in answers.js.
export default function ChatBot() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: "bot", text: GREETING }]);
  const [text, setText] = useState("");
  const endRef = useRef(null);
  const buttonRef = useRef(null);
  const inApp =
    pathname.startsWith("/dashboard") || pathname.startsWith("/admin");

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "start" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = (question, answer) =>
    setMessages((m) => [
      ...m,
      { from: "me", text: question },
      { from: "bot", text: answer ?? NO_MATCH },
    ]);

  const submit = (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    ask(q, findAnswer(q)?.a);
    setText("");
  };

  // The dashboard has a sidebar on large screens and a bottom bar on phones.
  const spot = inApp ? "bottom-[84px] right-4 lg:bottom-5" : "bottom-5 right-4";

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Crypgo helper"
          className={`fixed z-[60] flex max-h-[min(34rem,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0e131d] shadow-2xl ${
            inApp
              ? "bottom-[148px] right-4 lg:bottom-[84px]"
              : "bottom-[84px] right-4"
          }`}
        >
          <header className="flex items-center justify-between bg-primary px-4 py-3 text-darkmode">
            <p className="text-16 font-medium">Crypgo helper</p>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              className="rounded-lg p-1 hover:bg-black/10"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div
            className="flex-1 space-y-3 overflow-y-auto p-4"
            aria-live="polite"
          >
            {messages.map((m, i) => (
              <p
                key={i}
                ref={i === messages.length - 1 ? endRef : null}
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-14 leading-relaxed ${
                  m.from === "me"
                    ? "ml-auto bg-primary text-darkmode"
                    : "bg-white/[0.07] text-white"
                }`}
              >
                {m.text}
              </p>
            ))}
            <div className="flex flex-wrap gap-2 pt-1">
              {TOPICS.map((t) => (
                <button
                  key={t.q}
                  type="button"
                  onClick={() => ask(t.q, t.a)}
                  className="rounded-full border border-primary/50 px-3 py-1.5 text-left text-14 text-primary hover:bg-primary/10"
                >
                  {t.q}
                </button>
              ))}
            </div>
            <p className="text-14 text-muted/60">
              More guides in the{" "}
              <Link
                to="/docs"
                className="text-primary underline"
                onClick={() => setOpen(false)}
              >
                Help centre
              </Link>
              .
            </p>
          </div>
          <form
            onSubmit={submit}
            className="flex gap-2 border-t border-white/10 p-3"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={200}
              placeholder="Type a question"
              aria-label="Type a question"
              className="min-w-0 flex-1 rounded-xl border border-white/15 bg-transparent px-3 py-2 text-14 text-white placeholder:text-muted/50 focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send"
              className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-darkmode hover:bg-primary/85"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`fixed z-[60] grid h-14 w-14 place-items-center rounded-full bg-primary text-darkmode shadow-xl transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${spot}`}
      >
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>
    </>
  );
}
