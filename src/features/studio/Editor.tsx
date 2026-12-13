"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { SongReader } from "@/features/reader/SongReader";
import {
  blank,
  emptyRights,
  rpc,
  publicationState,
  type Draft,
  type Sheet,
} from "./store";
import { exportChordPro, importChordPro } from "./arrangement";
import { Lyrics } from "./Lyrics";
import styles from "./Studio.module.css";
export function OpenEditor({ id, copy }: { id?: string; copy?: string }) {
  const [initial, setInitial] = useState<Draft>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      const draft =
        id || copy
          ? await rpc<Draft>("studio_read", { target: id || copy })
          : blank();
      if (copy) {
        const fresh = blank();
        fresh.sheet = {
          ...draft.sheet,
          slug: fresh.sheet.slug,
          title: draft.sheet.title + " (copy)",
        };
        return fresh;
      }
      return draft;
    }
    load()
      .then((v) => {
        if (active) setInitial(v);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id, copy]);
  if (error) return <p role="alert">{error}</p>;
  return initial ? (
    <Editor initial={initial} copy={copy} />
  ) : (
    <p role="status">Opening arrangement…</p>
  );
}
type Content = Pick<Draft, "sheet" | "rights">;
function Editor({ initial, copy }: { initial: Draft; copy?: string }) {
  const [record, setRecord] = useState(initial);
  const [content, setContent] = useState<Content>(initial),
    [saved, setSaved] = useState<Content>(initial);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [status, setStatus] = useState(""),
    [preview, setPreview] = useState(false);
  const [buffer, setBuffer] = useState<string | null>(null),
    [revision, setRevision] = useState(1);
  const [past, setPast] = useState<Content[]>([]),
    [future, setFuture] = useState<Content[]>([]),
    lock = useRef(false);
  const dirty = content !== saved;
  const { sheet, rights } = content;
  function change(next: Content) {
    setPast([...past.slice(-59), content]);
    setFuture([]);
    setContent(next);
    setStatus("");
  }
  function patch(values: Partial<Sheet>) {
    change({ ...content, sheet: { ...sheet, ...values } });
  }
  function history(redo: boolean) {
    const from = redo ? future : past,
      to = redo ? past : future;
    const next = from.at(-1);
    if (next) {
      (redo ? setFuture : setPast)(from.slice(0, -1));
      (redo ? setPast : setFuture)([...to, content]);
      setContent(next);
    }
  }
  const save = useCallback(async () => {
    if (lock.current || record.archived || (!dirty && record.head)) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const next = await rpc<Draft>("studio_save", {
        target: record.id,
        expected: record.generation,
        slug_value: content.sheet.slug,
        sheet: content.sheet,
        rights_data: content.rights,
        duplicate_of: copy || null,
      });
      setRecord(next);
      setSaved(content);
      setStatus("Draft saved · revision " + next.head);
      if (!record.head)
        window.history.replaceState(
          window.history.state,
          "",
          "/studio/edit/?id=" + next.id,
        );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }, [content, copy, dirty, record]);
  useEffect(() => {
    if (!dirty || busy || error || record.archived) return;
    const id = setTimeout(save, 1800);
    return () => clearTimeout(id);
  }, [dirty, busy, error, save, record.archived]);
  useEffect(() => {
    if (!dirty && buffer === null) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const click = (e: MouseEvent) => {
      const link = e.target instanceof Element && e.target.closest("a[href]");
      if (link && !window.confirm("Leave with unsaved changes?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", click, true);
    };
  }, [dirty, buffer]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [save]);
  async function operation(action: string) {
    if (lock.current || dirty || buffer !== null) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      if (action === "revision") {
        const old = await rpc<Draft>("studio_read", {
          target: record.id,
          version_num: revision,
        });
        change({ sheet: old.sheet, rights: old.rights });
        setStatus("Recovered revision " + revision + " into draft.");
      } else {
        const next = await rpc<Draft>("studio_transition", {
          target: record.id,
          expected: record.generation,
          operation: action,
        });
        setRecord(next);
        setStatus(publicationState(next));
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const texts = {
    title: "Song title",
    artist: "Artist",
    composer: "Composer",
    transliteration: "Transliterated title",
    description: "Arrangement notes",
  } as const;
  const choices = {
    language: ["English", "Malayalam"],
    key: [
      "C",
      "Db",
      "D",
      "Eb",
      "E",
      "F",
      "F#",
      "G",
      "Ab",
      "A",
      "Bb",
      "B",
      sheet.key,
    ],
    meter: ["2/4", "3/4", "4/4", "6/8", "12/8"],
    difficulty: ["Beginner", "Intermediate", "Advanced"],
  };
  return (
    <>
      <a href="/studio/">← Catalogue</a>
      <header>
        <h1>{sheet.title || "Untitled arrangement"}</h1>
        <span>{publicationState(record)} · Guitar</span>
      </header>
      <div className={styles.tools}>
        <button
          disabled={busy || record.archived || buffer !== null}
          onClick={save}
        >
          Save draft
        </button>
        <button
          disabled={record.archived || !past.length || buffer !== null}
          onClick={() => history(false)}
        >
          Undo
        </button>
        <button
          disabled={record.archived || !future.length || buffer !== null}
          onClick={() => history(true)}
        >
          Redo
        </button>
        <button
          className={styles.switcher}
          onClick={() => setPreview(!preview)}
        >
          {preview ? "Edit arrangement" : "Preview arrangement"}
        </button>
      </div>
      <p role="status">
        {busy ? "Saving…" : dirty ? "Unsaved changes" : status}
      </p>
      {error && <p role="alert">{error}</p>}
      <div className={styles.split} data-preview={preview}>
        <div className={styles.edit}>
          <fieldset disabled={record.archived || buffer !== null}>
            <legend>Arrangement</legend>
            <details open={!initial.head}>
              <summary>Song details</summary>
              <div className={styles.fields}>
                {Object.entries(texts).map(([k, label]) => (
                  <label key={k}>
                    {label}
                    <input
                      value={sheet[k as keyof typeof texts]}
                      onChange={(e) => patch({ [k]: e.target.value })}
                    />
                  </label>
                ))}
                <label>
                  Public URL slug
                  <input
                    disabled={record.head > 0 || busy}
                    value={sheet.slug}
                    onChange={(e) => patch({ slug: e.target.value })}
                  />
                </label>
                <label>
                  Search aliases (comma separated)
                  <input
                    value={sheet.aliases.join(",")}
                    onChange={(e) =>
                      patch({ aliases: e.target.value.split(",") })
                    }
                  />
                </label>
                {Object.entries(choices).map(([k, options]) => (
                  <label key={k}>
                    {k[0]!.toUpperCase() + k.slice(1)}
                    <select
                      value={sheet[k as keyof typeof choices]}
                      onChange={(e) => patch({ [k]: e.target.value })}
                    >
                      {[...new Set(options)].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                ))}
                {(["capo", "bpm"] as const).map((k) => (
                  <label key={k}>
                    {k.toUpperCase()}
                    <input
                      type="number"
                      value={sheet[k]}
                      onChange={(e) => patch({ [k]: Number(e.target.value) })}
                    />
                  </label>
                ))}
              </div>
            </details>
            <h2>Lyrics &amp; chords</h2>
            <Lyrics
              sections={sheet.sections}
              onChange={(sections) => patch({ sections })}
            />
          </fieldset>
          <h2>ChordPro</h2>
          {buffer === null ? (
            <button onClick={() => setBuffer(exportChordPro(sheet))}>
              Import / export ChordPro
            </button>
          ) : (
            <>
              <label>
                ChordPro source
                <textarea
                  aria-label="ChordPro source"
                  rows={12}
                  value={buffer}
                  onChange={(e) => setBuffer(e.target.value)}
                />
              </label>
              <button
                disabled={record.archived}
                onClick={() => {
                  try {
                    patch(importChordPro(buffer, sheet));
                    setBuffer(null);
                    setError("");
                  } catch (e) {
                    setError((e as Error).message);
                  }
                }}
              >
                Apply import
              </button>
              <button onClick={() => setBuffer(null)}>Close source</button>
            </>
          )}
          <fieldset disabled={record.archived || buffer !== null}>
            <legend>Content rights</legend>
            <div className={styles.fields}>
              {(Object.keys(emptyRights) as (keyof typeof rights)[]).map(
                (k) => (
                  <label key={k}>
                    {k === "reference" ? "Private licence reference" : k}
                    {k === "status" ? (
                      <select
                        value={rights.status}
                        onChange={(e) =>
                          change({
                            sheet,
                            rights: { ...rights, status: e.target.value },
                          })
                        }
                      >
                        {[
                          "Unreviewed",
                          "Original",
                          "Licensed",
                          "Public domain",
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={k === "expiry" ? "date" : "text"}
                        value={rights[k]}
                        onChange={(e) =>
                          change({
                            sheet,
                            rights: { ...rights, [k]: e.target.value },
                          })
                        }
                      />
                    )}
                  </label>
                ),
              )}
            </div>
          </fieldset>
          {record.head > 0 && (
            <fieldset disabled={busy || dirty || buffer !== null}>
              <legend>Publication &amp; revisions</legend>
              <div className={styles.tools}>
                {(record.archived
                  ? ["restore"]
                  : [
                      "publish",
                      ...(record.published ? ["unpublish"] : []),
                      "archive",
                    ]
                ).map((a) => (
                  <button key={a} onClick={() => operation(a)}>
                    {a[0]!.toUpperCase() + a.slice(1)}
                  </button>
                ))}
              </div>
              {!record.archived && (
                <>
                  <label>
                    Previous revision
                    <input
                      type="number"
                      min={1}
                      max={record.head}
                      value={revision}
                      onChange={(e) => setRevision(Number(e.target.value))}
                    />
                  </label>
                  <button onClick={() => operation("revision")}>
                    Recover as draft
                  </button>
                </>
              )}
            </fieldset>
          )}
        </div>
        <div className={styles.preview}>
          <h2>Reader preview</h2>
          <SongReader song={{ ...sheet, attribution: rights.attribution }} />
        </div>
      </div>
    </>
  );
}
