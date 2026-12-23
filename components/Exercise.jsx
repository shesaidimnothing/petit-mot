import { useState, useRef, useEffect } from "react";
import { data, notes, names, levels } from "../lib/course";
import { Button, Details, Sound, Example, shuffled, fold } from "./Shared";
import Recorder from "./Recorder";
const clean = (s) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[.,!?;:]/g, "")
    .replace(/’/g, "'")
    .replace(/\s+/g, " ")
    .trim();
export default function Exercise({
  id,
  step,
  session,
  state,
  update,
  advance,
  back,
  exit,
}) {
  const d = data[id],
    n = notes[id],
    input = useRef(null),
    feedbackRef = useRef(null);
  const [entry, setEntry] = useState(""),
    [picked, setPicked] = useState([]),
    [feedback, setFeedback] = useState(null);
  const [pool] = useState(() =>
    shuffled(d[9].replace(/[.,!?]/g, "").split(/[- ]+/)),
  );
  const [order] = useState(() => shuffled([0, 1, 2]));
  const next = (
    <Button kind="primary" onClick={advance}>
      Continue
    </Button>
  );
  const example = (k) => <Example lesson={d} index={k} />;
  const hint = (title, text) => <Details title={title}>{text}</Details>;
  const audio = (k) => (
    <>
      <Sound text={d[k]} />
      {hint(
        "Use text instead",
        <>
          {d[k]}
          <p>{n[k === 4 ? 2 : 3]}</p>
        </>,
      )}
    </>
  );
  useEffect(() => {
    feedbackRef.current?.scrollIntoView({ block: "nearest" });
  }, [feedback]);
  function answer(value) {
    if (feedback?.ok) return;
    const target = step === 6 ? d[4] : d[9],
      key = id + ":" + step;
    const normalize = (s) =>
      step === 5 ? clean(s).replaceAll("-", " ") : clean(s);
    const ok =
      typeof value === "number"
        ? value === 0
        : normalize(value) === normalize(target);
    let message = "Try again.";
    if (ok)
      message = "Bravo ! " + (step === 2 ? n[5] : step === 3 ? d[6] : target);
    else if (typeof value === "string") {
      const a = normalize(value),
        b = normalize(target),
        words = b.split(" "),
        j = words.findIndex((w, k) => w !== a.split(" ")[k]);
      message =
        fold(a) === fold(b)
          ? "Check your accents."
          : j < 0
            ? "There are extra words at the end."
            : "Check word " +
              (j + 1) +
              ". It starts with “" +
              words[j][0] +
              "”.";
    } else if (step === 9)
      message = "That means “" + d[value === 1 ? 5 : 7] + "” in this lesson.";
    else if (step === 3)
      message = "Listen again for “" + d[6].split(" ")[0] + "”.";
    update((prev) => {
      if (!ok) return { ...prev, errors: [...new Set([...prev.errors, key])] };
      const day = new Date().toDateString();
      return {
        ...prev,
        xp: prev.xp + 5,
        history: { ...prev.history, [day]: (prev.history[day] || 0) + 1 },
        errors: session ? prev.errors.filter((x) => x !== key) : prev.errors,
      };
    });
    setFeedback({ ok, message });
  }
  const choices = (arr) =>
    order.map((j) => (
      <Button kind="option" key={j} onClick={() => answer(j)}>
        {arr[j]}
      </Button>
    ));
  function tile(j) {
    return (
      <Button
        kind="chip"
        key={j}
        onClick={() => {
          if (!feedback?.ok)
            setPicked((p) =>
              p.includes(j) ? p.filter((k) => k !== j) : [...p, j],
            );
        }}
      >
        {pool[j]}
      </Button>
    );
  }
  function insert(letter) {
    const el = input.current,
      start = el.selectionStart;
    setEntry(entry.slice(0, start) + letter + entry.slice(el.selectionEnd));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 1, start + 1);
    });
  }
  const index = session ? session.index + 1 : step + 1,
    total = session ? session.items.length : 10;
  return (
    <article>
      <div className="bar">
        <Button kind="" onClick={exit}>
          {session ? "End practice" : "All lessons"}
        </Button>
        <Button
          kind=""
          onClick={() =>
            update((p) => ({
              ...p,
              saved: p.saved.includes(id)
                ? p.saved.filter((x) => x !== id)
                : [...p.saved, id],
            }))
          }
        >
          {state.saved.includes(id) ? "★ Saved" : "☆ Save"}
        </Button>
      </div>
      <small>
        {session ? session.label : levels[Math.floor(id / 6)] + " · " + d[0]}{" "}
        &nbsp; / &nbsp; {index} OF {total}
      </small>
      <progress value={index} max={total} />
      <h1>{names[step]}</h1>
      {step === 0 && (
        <>
          <h2>{n[0]}</h2>
          <p>{n[1]}</p>
          {hint("Full rule & forms", <p>{d[3]}</p>)}
          {example(4)}
          {next}
        </>
      )}
      {step === 1 && (
        <>
          {example(4)}
          <p>{n[2]}</p>
          {example(6)}
          <p>{n[3]}</p>
          {next}
        </>
      )}
      {step === 2 && (
        <>
          <h2>{n[4]}</h2>
          <p>Choose the best fit. Compare the meaning as well as the ending.</p>
          {choices(n.slice(5, 8))}
          {hint("Hint", n[1])}
        </>
      )}
      {step === 3 && (
        <>
          <p>
            Play the phrase twice. First listen for familiar sounds, then match
            the whole idea.
          </p>
          {audio(6)}
          {choices([d[7], d[5], data[(id + 1) % 18][5]])}
          {hint("Listening tip", n[3])}
        </>
      )}
      {step === 4 && (
        <>
          {example(4)}
          <p>{n[2]}</p>
          <p>
            Repeat slowly, then match the normal rhythm. Record yourself and
            compare the pauses and final sounds. You can also practice aloud
            without a microphone.
          </p>
          <Recorder />
          {next}
        </>
      )}
      {step === 5 && (
        <>
          <p>
            Tap the words in order. Tap a chosen word to put it back.
            Punctuation comes later.
          </p>
          <h2>{d[8]}</h2>
          <div className="answer">{picked.map(tile)}</div>
          <div className="box">
            {pool.map((_, j) => (picked.includes(j) ? null : tile(j)))}
          </div>
          <Button
            kind="primary"
            onClick={() => answer(picked.map((j) => pool[j]).join(" "))}
          >
            Check order
          </Button>
          {hint("Show the pattern", n[9])}
        </>
      )}
      {(step === 6 || step === 7) && (
        <>
          {step === 6 ? (
            <>
              <p>
                Listen in short chunks and write the French phrase. Replay it as
                often as you need.
              </p>
              {audio(4)}
            </>
          ) : (
            <>
              <h2>{d[8]}</h2>
              <p>
                Use this lesson’s wording. Capitals and sentence punctuation are
                optional. Accents count.
              </p>
            </>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              answer(entry);
            }}
          >
            <label>
              Your answer in French
              <input
                ref={input}
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                required
                autoComplete="off"
                spellCheck={false}
                lang="fr"
              />
            </label>
            {[..."éèêëàâîïôùûüçœ’"].map((c) => (
              <Button kind="chip" key={c} onClick={() => insert(c)}>
                {c}
              </Button>
            ))}
            <br />
            <button className="primary">Check answer</button>
          </form>
          {hint("Need a hint?", step === 6 ? n[2] : n[9])}
          {hint("Compare with the model", d[step === 6 ? 4 : 9])}
        </>
      )}
      {step === 8 && (
        <>
          <aside>{d[10]}</aside>
          <p>
            Start from one example, change one detail, then respond without
            reading. If you’re solo, write both sides of the conversation.
          </p>
          {example(6)}
          <p>{n[3]}</p>
          <label>
            My notes · saved on this browser
            <textarea
              rows={4}
              value={state.draft[id] || ""}
              onChange={(e) => {
                const value = e.target.value;
                update((p) => ({ ...p, draft: { ...p.draft, [id]: value } }));
              }}
            />
          </label>
          {hint(
            "Self-check",
            "Read your answer aloud. Check the subject and verb, then the accents. " +
              n[9],
          )}
          {next}
        </>
      )}
      {step === 9 && (
        <>
          <p>
            One last check. Pick the version you would write for this prompt.
          </p>
          <h2>{d[8]}</h2>
          {choices([d[9], d[4], d[6]])}
          {hint("Review the rule", n[1])}
        </>
      )}
      <div role="status">
        {feedback && (
          <aside ref={feedbackRef} className={feedback.ok ? "good" : "bad"}>
            <strong>{feedback.message}</strong>
            <p>{n[step === 2 ? 8 : step === 3 ? 3 : step === 6 ? 2 : 9]}</p>
            {feedback.ok && (
              <Button kind="primary" onClick={advance}>
                {!session && step === 9 ? "Finish lesson" : "Continue"} · +5 XP
              </Button>
            )}
          </aside>
        )}
      </div>
      {!session && step > 0 && (
        <Button kind="" onClick={back}>
          Previous step
        </Button>
      )}
      {step > 0 &&
        hint(
          "Lesson reference",
          <>
            {d[3]}
            <p>{n[1]}</p>
          </>,
        )}
    </article>
  );
}
