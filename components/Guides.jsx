import { useState } from "react";
import { data, notes, guides, verbs, num } from "../lib/course";
import { Details, Button, Example, speak, fold } from "./Shared";
export default function Guides({ lesson }) {
  const [query, setQuery] = useState("");
  const numbers = Array.from({ length: 101 }, (_, i) => num(i));
  const bank = guides.map(([title, paragraphs], i) => ({
    title,
    keywords:
      paragraphs.join(" ") +
      " " +
      (i === 1 ? numbers.join(" ") : i === 2 ? verbs.flat().join(" ") : ""),
    body: (
      <>
        {paragraphs.map((p, j) => (
          <div key={j}>
            <p>{p}</p>
            {i === 0 && (j === 0 || j === 2) && (
              <Button
                onClick={() =>
                  speak(j ? "bon, bonne, les amis, et elle" : "tu, tout")
                }
              >
                {j ? "▶ Compare" : "▶ Tu / tout"}
              </Button>
            )}
          </div>
        ))}
        {i === 1 &&
          numbers.map((word, k) => (
            <Button kind="chip" key={k} onClick={() => speak(word)}>
              {k} · {word}
            </Button>
          ))}
        {i === 2 &&
          verbs.map(([verb, ...forms]) => (
            <Details key={verb} title={verb}>
              <table>
                <tbody>
                  {forms.map((form, k) => {
                    const pronoun = ["je", "tu", "il", "nous", "vous", "ils"][
                        k
                      ],
                      phrase =
                        (k === 0 && /^[aeéio]/.test(form)
                          ? "j’"
                          : pronoun + " ") + form;
                    return (
                      <tr key={k}>
                        <td>{pronoun}</td>
                        <td>
                          <Button onClick={() => speak(phrase)}>
                            ▶ {phrase}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Details>
          ))}
      </>
    ),
  }));
  data.forEach((d, i) =>
    bank.push({
      title: d[0] + " · " + d[1],
      keywords: [...d, ...notes[i]].join(" "),
      body: (
        <>
          <p>{d[3]}</p>
          <p>{notes[i][1]}</p>
          <Example lesson={d} index={4} />
          {notes[i][2]}
          <Example lesson={d} index={6} />
          {notes[i][3]}
          <aside>{notes[i][8]}</aside>
          <Button onClick={() => lesson(i)}>Open lesson</Button>
        </>
      ),
    }),
  );
  const matches = bank.filter((item) =>
    fold(item.title + " " + item.keywords).includes(fold(query.trim())),
  );
  return (
    <article>
      <h1>Study guides</h1>
      <input
        aria-label="Search guides"
        placeholder="Search a topic, verb or phrase…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.map((g) => (
        <Details key={g.title} title={g.title}>
          {g.body}
        </Details>
      ))}
      {!matches.length && <p>No matching guides.</p>}
    </article>
  );
}
