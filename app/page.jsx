"use client";
import { Fragment, useState, useEffect } from "react";
import { data, levels, notes } from "../lib/course";
import Mascot from "../components/Mascot";
import Exercise from "../components/Exercise";
import Guides from "../components/Guides";
import { Button, Sound, shuffled } from "../components/Shared";

const empty = {
  done: [],
  steps: {},
  errors: [],
  saved: [],
  history: {},
  draft: {},
  xp: 0,
  level: 0,
};
const pages = ["Lessons", "Practice", "Guides", "Progress"];
const modes = [
  "Mixed review",
  "Grammar quiz",
  "Listening",
  "Word order",
  "Dictation",
  "Translation",
  "Flashcards",
];
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export default function Course() {
  const [state, update] = useState(empty),
    [legacy, setLegacy] = useState([]),
    [ready, setReady] = useState(false);
  const [view, setView] = useState("Lessons"),
    [level, setLevel] = useState(0),
    [id, setId] = useState(0),
    [step, setStep] = useState(0);
  const [session, setSession] = useState(null),
    [revealed, setRevealed] = useState(false),
    [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = { ...empty, ...read("petitPath", empty) };
    update(saved);
    setLevel(saved.level);
    setLegacy(read("petitMot", []));
    setReady(true);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const preference = localStorage.getItem("petitMotTheme");
      setDark(preference ? preference === "dark" : media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (ready) document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [ready, dark]);
  useEffect(() => {
    if (ready) localStorage.setItem("petitPath", JSON.stringify(state));
  }, [ready, state]);
  useEffect(() => {
    window.scrollTo(0, 0);
    return () => window.speechSynthesis?.cancel();
  }, [view, step, id, session?.index]);
  function chooseLevel(l) {
    setLevel(l);
    update((p) => ({ ...p, level: l }));
  }
  function navigate(v) {
    setSession(null);
    setView(v);
  }
  function lesson(i) {
    chooseLevel(Math.floor(i / 6));
    setId(i);
    setStep(state.steps[i] || 0);
    setSession(null);
    setView("Exercise");
    update((p) => ({ ...p, last: i }));
  }
  const ids = Array.from({ length: 6 }, (_, k) => level * 6 + k);
  const current =
    ids.find((i) => i === state.last && state.steps[i]) ??
    ids.find((i) => state.steps[i]) ??
    ids.find((i) => !state.done.includes(i)) ??
    ids[0];
  const tabs = (
    <nav>
      {levels.map((x, j) => (
        <Button
          key={x}
          kind={level === j ? "on" : ""}
          onClick={() => chooseLevel(j)}
        >
          {x}
        </Button>
      ))}
    </nav>
  );
  function start(mode) {
    const source = mode === 8 ? state.saved : ids;
    const stages = [null, 2, 3, 5, 6, 7];
    const items =
      mode === 7
        ? shuffled(state.errors).map((k) => k.split(":").map(Number))
        : mode === 6
          ? shuffled(
              source.flatMap((i) => [
                [i, 4],
                [i, 6],
              ]),
            )
          : shuffled(
              source.flatMap((i) =>
                (stages[mode] ? [stages[mode]] : [2, 3, 5, 6, 7]).map((s) => [
                  i,
                  s,
                ]),
              ),
            ).slice(0, 5);
    if (!items.length) return;
    setSession({
      items,
      index: 0,
      label: mode === 7 ? "Mistake review" : "Practice",
    });
    setId(items[0][0]);
    setStep(items[0][1]);
    setRevealed(false);
    setView(mode === 6 ? "Cards" : "Exercise");
  }
  function advance(again = false) {
    if (session) {
      const index = session.index + 1,
        items = again
          ? [...session.items, session.items[session.index]]
          : session.items;
      setSession({ ...session, items, index });
      setRevealed(false);
      if (index === items.length) {
        setView(view === "Cards" ? "Deck complete" : "Round complete");
        return;
      }
      setId(items[index][0]);
      setStep(items[index][1]);
      return;
    }
    if (step < 9) {
      setStep(step + 1);
      update((p) => ({
        ...p,
        steps: { ...p.steps, [id]: Math.max(p.steps[id] || 0, step + 1) },
      }));
      return;
    }
    update((p) => ({
      ...p,
      done: [...new Set([...p.done, id])],
      steps: { ...p.steps, [id]: 0 },
    }));
    setView("Lesson complete");
  }
  const d = data[id],
    section = pages.includes(view) ? view : session ? "Practice" : "Lessons";
  const today = new Date(),
    count = state.history[today.toDateString()] || 0;
  if (!count) today.setDate(today.getDate() - 1);
  let streak = 0;
  while (state.history[today.toDateString()]) {
    streak++;
    today.setDate(today.getDate() - 1);
  }
  return (
    <>
      <header>
        <button id="brand" onClick={() => navigate("Lessons")}>
          <span className="flag" aria-hidden="true" />
          Petit Mot
        </button>
        <nav id="menu">
          {pages.map((v) => (
            <Button
              key={v}
              kind={v === section ? "on" : ""}
              onClick={() => navigate(v)}
            >
              {v}
            </Button>
          ))}
        </nav>
        <button
          id="theme-toggle"
          aria-pressed={dark}
          onClick={() => {
            localStorage.setItem("petitMotTheme", dark ? "light" : "dark");
            setDark(!dark);
          }}
        >
          Dark mode
        </button>
      </header>
      <main id="app">
        {view === "Lessons" && (
          <>
            <div className="welcome">
              <h2>
                Bonjour<span> !</span>
              </h2>
              <button
                className="points"
                aria-label={"View progress, " + state.xp + " XP"}
                onClick={() => navigate("Progress")}
              >
                ✦ &nbsp; {state.xp} XP
              </button>
            </div>
            <section className="feature">
              <div>
                <small>
                  {levels[level].toUpperCase()} &nbsp; / &nbsp; LESSON 0
                  {(current % 6) + 1} &nbsp; · &nbsp; 10 STEPS
                </small>
                <h1>{data[current][0]}</h1>
                <p>{data[current][2]}</p>
                <Button kind="primary" onClick={() => lesson(current)}>
                  {state.done.includes(current)
                    ? "Review"
                    : state.steps[current]
                      ? "Resume"
                      : "Start"}{" "}
                  lesson
                </Button>
              </div>
              <Mascot />
            </section>
            <div className="tabs">
              <h2>Your learning path</h2>
              {tabs}
            </div>
            <div className="path-grid">
              {ids.map((i, j) => (
                <button
                  key={i}
                  className="row lesson-card"
                  style={{ "--order": j }}
                  onClick={() => lesson(i)}
                >
                  <span className="icon">
                    {["Aa", "123", "V", "Le", "é", "✎"][j]}
                  </span>
                  <span>
                    {data[i][0]}
                    <em>
                      {data[i][1]} ·{" "}
                      {state.done.includes(i) ? 10 : state.steps[i] || 0}/10
                      steps
                    </em>
                  </span>
                  <span>
                    {state.done.includes(i) ? "✓ Done" : "Lesson 0" + (j + 1)}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {view === "Exercise" && (
          <Exercise
            key={[id, step, session?.index].join("-")}
            {...{ id, step, state, update, session }}
            advance={() => advance()}
            back={() => setStep(step - 1)}
            exit={() => navigate(session ? "Practice" : "Lessons")}
          />
        )}
        {view === "Practice" && (
          <article>
            <h1>Practice</h1>
            <p>
              Choose a level for a five-question round or flip through its
              phrases.
            </p>
            {tabs}
            <div className="box">
              {modes.map((m, i) => (
                <Button key={m} kind="row" onClick={() => start(i)}>
                  {m}
                </Button>
              ))}
            </div>
            <h2>Across all levels</h2>
            {state.errors.length ? (
              <Button kind="primary" onClick={() => start(7)}>
                Review mistakes · {state.errors.length}
              </Button>
            ) : (
              <p>
                Missed questions appear here. Answer them in review to clear
                them.
              </p>
            )}
            {state.saved.length ? (
              <Button onClick={() => start(8)}>Saved lesson mix</Button>
            ) : (
              <p>Save a lesson with the star to practice it here.</p>
            )}
          </article>
        )}
        {view === "Cards" && (
          <article>
            <small>
              FLASHCARDS · {session.index + 1} OF {session.items.length}
            </small>
            <h1>{d[step]}</h1>
            <Sound text={d[step]} />
            <div className="box">
              {revealed ? (
                <>
                  <h2>{d[step + 1]}</h2>
                  <p>{notes[id][step === 4 ? 2 : 3]}</p>
                  <Button onClick={() => advance(true)}>Again</Button>
                  <Button kind="primary" onClick={() => advance()}>
                    Got it
                  </Button>
                </>
              ) : (
                <Button kind="primary" onClick={() => setRevealed(true)}>
                  Reveal meaning
                </Button>
              )}
            </div>
          </article>
        )}
        {view === "Guides" && <Guides lesson={lesson} />}
        {view === "Progress" && (
          <article>
            <h1>Your progress</h1>
            <aside>
              <b>
                {state.xp} XP · {streak} day streak · {state.done.length}/18
                guided lessons
              </b>
              <p>Daily goal · {count} of 5 correct answers</p>
              <progress max={5} value={count} />
              Each correct check earns 5 XP. Saved in this browser.
            </aside>
            {levels.map((x, i) => {
              const n = state.done.filter(
                (j) => Math.floor(j / 6) === i,
              ).length;
              return (
                <Fragment key={x}>
                  <div className="bar">
                    <h2>{x}</h2>
                    <Button
                      onClick={() => {
                        chooseLevel(i);
                        navigate("Lessons");
                      }}
                    >
                      {n} / 6 completed
                    </Button>
                  </div>
                  <progress max={6} value={n} />
                </Fragment>
              );
            })}
            <Button
              onClick={() =>
                state.errors.length ? start(7) : navigate("Practice")
              }
            >
              Practice mistakes ({state.errors.length})
            </Button>
            {[
              ["Saved lessons", state.saved],
              ["Previous course completions", legacy],
              [
                "In progress",
                data.map((_, i) => i).filter((i) => state.steps[i]),
              ],
            ].map(
              ([title, list]) =>
                list.length > 0 && (
                  <Fragment key={title}>
                    <h2>{title}</h2>
                    {list.map((i) => (
                      <Button key={i} kind="row" onClick={() => lesson(i)}>
                        {data[i][0]}
                      </Button>
                    ))}
                  </Fragment>
                ),
            )}
          </article>
        )}
        {view === "Lesson complete" && (
          <article>
            <small>10 OF 10 STEPS</small>
            <h1>Très bien !</h1>
            <p>
              {d[0]} complete. {notes[id][9]}
            </p>
            <div className="box">
              {d[9]}
              <br />
              <Sound text={d[9]} />
            </div>
            <Button
              kind="primary"
              onClick={() =>
                id === 17 ? navigate("Progress") : lesson(id + 1)
              }
            >
              {id === 17 ? "View progress" : "Next lesson"}
            </Button>
            <Button onClick={() => navigate("Lessons")}>All lessons</Button>
          </article>
        )}
        {["Round complete", "Deck complete"].includes(view) && (
          <article>
            <h1>
              {view}
              {view === "Round complete" ? "!" : ""}
            </h1>
            {view === "Round complete" && (
              <p>
                You finished {session.index} exercises. {state.errors.length}{" "}
                left in mistake review.
              </p>
            )}
            <Button onClick={() => navigate("Practice")}>More practice</Button>
          </article>
        )}
      </main>
    </>
  );
}
