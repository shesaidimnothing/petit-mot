export function Button({ children, onClick, kind = "on", ...props }) {
  return (
    <button type="button" className={kind} onClick={onClick} {...props}>
      {children}
    </button>
  );
}
export function Details({ title, children }) {
  return (
    <details>
      <summary>{title}</summary>
      {children}
    </details>
  );
}
export function speak(text, rate = 0.91) {
  if (!window.speechSynthesis)
    return alert("Speech playback is unavailable in this browser.");
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "fr-FR";
  voice.rate = rate;
  voice.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      alert("Check that your device has a French voice installed.");
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(voice);
}
export function Sound({ text }) {
  return (
    <>
      <Button onClick={() => speak(text)}>▶ Listen</Button>
      <Button kind="" onClick={() => speak(text, 0.62)}>
        Slow
      </Button>
    </>
  );
}
export function Example({ lesson, index }) {
  return (
    <div className="box">
      <h2 lang="fr">{lesson[index]}</h2>
      {lesson[index + 1]}
      <br />
      <Sound text={lesson[index]} />
    </div>
  );
}
export const fold = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
