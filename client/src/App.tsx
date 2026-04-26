import { useEffect, useState, type FormEvent } from "react";
import { css, cx } from "../../styled-system/css";

type Bookmark = {
  id: number;
  title: string;
  url: string;
  notes: string;
  kind: "link" | "youtube";
  createdAt: string;
};

type FormState = {
  title: string;
  url: string;
  notes: string;
};

const initialForm: FormState = {
  title: "",
  url: "",
  notes: "",
};

export function App() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadBookmarks();
  }, []);

  async function loadBookmarks() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/bookmarks");
      const data = (await response.json()) as { bookmarks: Bookmark[] };
      setBookmarks(data.bookmarks);
    } catch {
      setError("Could not load bookmarks.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/bookmarks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Could not save bookmark.");
      }

      const data = (await response.json()) as { bookmark: Bookmark };
      setBookmarks((current) => [data.bookmark, ...current]);
      setForm(initialForm);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save bookmark.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const previous = bookmarks;
    setBookmarks((current) => current.filter((bookmark) => bookmark.id !== id));

    const response = await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setBookmarks(previous);
      setError("Could not delete bookmark.");
    }
  }

  return (
    <main
      className={css({
        minH: "100vh",
        px: { base: "5", md: "8" },
        py: { base: "8", md: "12" },
      })}
    >
      <section
        className={css({
          mx: "auto",
          maxW: "7xl",
          display: "grid",
          gap: "8",
          alignItems: "start",
          gridTemplateColumns: { base: "1fr", lg: "360px minmax(0, 1fr)" },
        })}
      >
        <aside
          className={css({
            position: { lg: "sticky" },
            top: { lg: "8" },
            bg: "rgba(255,255,255,0.84)",
            backdropFilter: "blur(18px)",
            borderRadius: "3xl",
            borderWidth: "1px",
            borderColor: "rgba(180, 83, 9, 0.18)",
            boxShadow: "0 24px 80px rgba(120, 53, 15, 0.12)",
            p: "6",
          })}
        >
          <p
            className={css({
              m: 0,
              color: "amber.700",
              fontSize: "sm",
              fontWeight: "semibold",
              textTransform: "uppercase",
              letterSpacing: "0.18em",
            })}
          >
            Link vault
          </p>
          <h1
            className={css({
              mt: "3",
              mb: "3",
              fontSize: { base: "4xl", md: "5xl" },
              lineHeight: "0.95",
              letterSpacing: "-0.04em",
            })}
          >
            Save articles and YouTube finds in one place.
          </h1>
          <p
            className={css({
              mt: 0,
              mb: "6",
              color: "stone.600",
              fontSize: "md",
              lineHeight: "1.7",
            })}
          >
            A compact starter for collecting references, tutorials, and videos
            with Bun, SQLite, React, and Panda.
          </p>

          <form className={css({ display: "grid", gap: "4" })} onSubmit={handleSubmit}>
            <Field
              label="Title"
              value={form.title}
              onChange={(value) => setForm((current) => ({ ...current, title: value }))}
              placeholder="Add a clear title"
            />
            <Field
              label="URL"
              value={form.url}
              onChange={(value) => setForm((current) => ({ ...current, url: value }))}
              placeholder="https://..."
              type="url"
            />
            <Field
              label="Notes"
              value={form.notes}
              onChange={(value) => setForm((current) => ({ ...current, notes: value }))}
              placeholder="Why is this worth saving?"
              multiline
            />

            <button
              type="submit"
              disabled={saving}
              className={css({
                border: "none",
                cursor: "pointer",
                borderRadius: "full",
                bg: "amber.500",
                color: "white",
                fontWeight: "bold",
                px: "5",
                py: "3.5",
                transition: "transform 0.18s ease, box-shadow 0.18s ease",
                boxShadow: "0 12px 32px rgba(245, 158, 11, 0.35)",
                _hover: {
                  transform: "translateY(-1px)",
                  boxShadow: "0 18px 36px rgba(245, 158, 11, 0.42)",
                },
                _disabled: {
                  cursor: "not-allowed",
                  opacity: 0.7,
                  transform: "none",
                },
              })}
            >
              {saving ? "Saving..." : "Save bookmark"}
            </button>

            {error ? (
              <p
                className={css({
                  m: 0,
                  color: "red.600",
                  fontSize: "sm",
                })}
              >
                {error}
              </p>
            ) : null}
          </form>
        </aside>

        <section
          className={css({
            display: "grid",
            gap: "4",
          })}
        >
          <div
            className={css({
              display: "flex",
              alignItems: "end",
              justifyContent: "space-between",
              gap: "4",
              flexWrap: "wrap",
            })}
          >
            <div>
              <p
                className={css({
                  m: 0,
                  color: "stone.500",
                  fontSize: "sm",
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                })}
              >
                Library
              </p>
              <h2
                className={css({
                  mt: "2",
                  mb: 0,
                  fontSize: { base: "2xl", md: "3xl" },
                })}
              >
                {bookmarks.length} saved and ready
              </h2>
            </div>

            <button
              type="button"
              onClick={() => void loadBookmarks()}
              className={css({
                borderRadius: "full",
                borderWidth: "1px",
                borderColor: "stone.300",
                bg: "rgba(255,255,255,0.7)",
                px: "4",
                py: "2.5",
                cursor: "pointer",
              })}
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <StateCard label="Loading your saved links..." />
          ) : bookmarks.length === 0 ? (
            <StateCard label="No bookmarks yet. Add your first article or video." />
          ) : (
            <div
              className={css({
                display: "grid",
                gap: "4",
                gridTemplateColumns: {
                  base: "1fr",
                  md: "repeat(2, minmax(0, 1fr))",
                },
              })}
            >
              {bookmarks.map((bookmark) => (
                <article
                  key={bookmark.id}
                  className={css({
                    bg: "rgba(255,255,255,0.78)",
                    backdropFilter: "blur(14px)",
                    borderRadius: "3xl",
                    borderWidth: "1px",
                    borderColor: "rgba(120, 53, 15, 0.12)",
                    p: "5",
                    display: "grid",
                    gap: "4",
                    boxShadow: "0 16px 50px rgba(120, 53, 15, 0.08)",
                  })}
                >
                  <div
                    className={css({
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "3",
                    })}
                  >
                    <span
                      className={cx(
                        css({
                          borderRadius: "full",
                          px: "3",
                          py: "1",
                          fontSize: "xs",
                          fontWeight: "bold",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                        }),
                        bookmark.kind === "youtube"
                          ? css({ bg: "red.100", color: "red.700" })
                          : css({ bg: "sky.100", color: "sky.700" }),
                      )}
                    >
                      {bookmark.kind}
                    </span>

                    <button
                      type="button"
                      onClick={() => void handleDelete(bookmark.id)}
                      className={css({
                        border: "none",
                        bg: "transparent",
                        color: "stone.500",
                        cursor: "pointer",
                        fontSize: "sm",
                      })}
                    >
                      Delete
                    </button>
                  </div>

                  <div>
                    <h3
                      className={css({
                        mt: 0,
                        mb: "2",
                        fontSize: "xl",
                        lineHeight: "1.15",
                      })}
                    >
                      {bookmark.title}
                    </h3>
                    <a
                      href={bookmark.url}
                      target="_blank"
                      rel="noreferrer"
                      className={css({
                        color: "amber.700",
                        textDecoration: "none",
                        wordBreak: "break-all",
                        _hover: { textDecoration: "underline" },
                      })}
                    >
                      {bookmark.url}
                    </a>
                  </div>

                  {bookmark.notes ? (
                    <p
                      className={css({
                        m: 0,
                        color: "stone.600",
                        lineHeight: "1.65",
                      })}
                    >
                      {bookmark.notes}
                    </p>
                  ) : null}

                  <p
                    className={css({
                      m: 0,
                      color: "stone.500",
                      fontSize: "sm",
                    })}
                  >
                    Saved {new Date(bookmark.createdAt).toLocaleString()}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  multiline?: boolean;
}) {
  const className = css({
    width: "100%",
    borderRadius: "2xl",
    borderWidth: "1px",
    borderColor: "rgba(120, 53, 15, 0.16)",
    bg: "rgba(255,255,255,0.9)",
    px: "4",
    py: "3",
    fontSize: "md",
    outline: "none",
    transition: "border-color 0.18s ease, box-shadow 0.18s ease",
    _focus: {
      borderColor: "amber.500",
      boxShadow: "0 0 0 4px rgba(245, 158, 11, 0.16)",
    },
  });

  return (
    <label className={css({ display: "grid", gap: "2" })}>
      <span
        className={css({
          color: "stone.700",
          fontSize: "sm",
          fontWeight: "medium",
        })}
      >
        {props.label}
      </span>
      {props.multiline ? (
        <textarea
          value={props.value}
          rows={4}
          placeholder={props.placeholder}
          onChange={(event) => props.onChange(event.target.value)}
          className={className}
        />
      ) : (
        <input
          value={props.value}
          type={props.type ?? "text"}
          placeholder={props.placeholder}
          onChange={(event) => props.onChange(event.target.value)}
          className={className}
        />
      )}
    </label>
  );
}

function StateCard({ label }: { label: string }) {
  return (
    <div
      className={css({
        borderRadius: "3xl",
        borderWidth: "1px",
        borderStyle: "dashed",
        borderColor: "rgba(120, 53, 15, 0.2)",
        bg: "rgba(255,255,255,0.62)",
        p: "8",
        textAlign: "center",
        color: "stone.600",
      })}
    >
      {label}
    </div>
  );
}
