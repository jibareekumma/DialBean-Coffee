import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { answerBarista } from "../engine/chat";
import { makeId } from "../engine/util";
import type { BaristaRecipe, ChatMessage } from "../types/coffee";
import { Icon } from "./Icon";

interface ChatPanelProps {
  recipe: BaristaRecipe;
}

const SUGGESTIONS: readonly string[] = [
  "How do I keep dark roast from tasting bitter?",
  "What if I brew this in a Moka pot instead?",
  "Any cozy spice or salt finishing trick?",
];

export const ChatPanel = function ({ recipe }: ChatPanelProps): ReactElement {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  const send = function (text: string): void {
    const question = text.trim();
    if (!question) {
      return;
    }
    const reply = answerBarista(question, recipe);
    setMessages((previous) => [
      ...previous,
      { id: makeId("u"), role: "user", content: question },
      { id: makeId("a"), role: "assistant", content: reply },
    ]);
    setDraft("");
  };

  const handleSubmit = function (event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    send(draft);
  };

  return (
    <div className="tab-body">
      <div className="chips">
        {SUGGESTIONS.map((question) => (
          <button key={question} type="button" className="chip" onClick={() => send(question)}>
            {question}
          </button>
        ))}
      </div>
      <div className="chat" role="log" aria-live="polite" aria-label="Conversation with Nico">
        {messages.length === 0 && <p className="muted small">Ask about grind, temperature, milk or swapping gear.</p>}
        {messages.map((message) => (
          <div key={message.id} className={`bubble bubble--${message.role}`}>
            <span className="bubble__who">{message.role === "user" ? "You" : "Nico"}</span>
            <p>{message.content}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="chat__form" onSubmit={handleSubmit}>
        <label htmlFor="chat-input" className="sr-only">
          Ask Nico a question
        </label>
        <input
          id="chat-input"
          type="text"
          className="input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask a follow-up"
          autoComplete="off"
        />
        <button type="submit" className="btn btn--primary" disabled={draft.trim().length === 0}>
          <Icon name="send" size={16} />
          Send
        </button>
      </form>
    </div>
  );
};
