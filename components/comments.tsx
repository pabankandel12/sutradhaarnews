"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { browserApi } from "@/lib/api";
type Comment = {
  id: string;
  body: string;
  createdAt: string;
  user: { name: string };
  replies?: Comment[];
};
export function Comments({ articleId }: { articleId: string }) {
  const [comments, setComments] = useState<Comment[]>([]),
    [text, setText] = useState("");
  const [reply, setReply] = useState<Comment | null>(null),
    [busy, setBusy] = useState(false),
    [signedIn, setSignedIn] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(
    null,
  );
  useEffect(() => {
    setSignedIn(Boolean(localStorage.getItem("sutradhaar_reader_token")));
    let active = true;
    browserApi<Comment[]>(`/comments/article/${articleId}`)
      .then((items) => {
        if (active) setComments(items);
      })
      .catch(() => {
        if (active) setNotice({ text: "प्रतिक्रिया लोड हुन सकेन।", error: true });
      });
    return () => {
      active = false;
    };
  }, [articleId]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !text.trim()) return;
    setBusy(true);
    try {
      await browserApi(`/comments/article/${articleId}`, {
        method: "POST",
        body: JSON.stringify({
          body: text.trim(),
          ...(reply ? { parentId: reply.id } : {}),
        }),
      });
      setText("");
      setReply(null);
      setNotice({
        text: "प्रतिक्रिया प्राप्त भयो। सम्पादकीय स्वीकृतिपछि प्रकाशित हुनेछ।",
        error: false,
      });
    } catch (error) {
      setNotice({
        text: error instanceof Error ? error.message : "प्रतिक्रिया पठाउन सकिएन",
        error: true,
      });
    } finally {
      setBusy(false);
    }
  };
  const render = (comment: Comment, nested = false) => (
    <article key={comment.id}>
      <div className="comment-avatar">{comment.user.name.charAt(0)}</div>
      <div>
        <h3>
          {comment.user.name}
          <time>{new Date(comment.createdAt).toLocaleDateString("ne-NP")}</time>
        </h3>
        <p>{comment.body}</p>
        {signedIn && !nested && (
          <button
            type="button"
            onClick={() => {
              setReply(comment);
              document.getElementById("comment")?.focus();
            }}
          >
            जवाफ दिनुहोस्
          </button>
        )}
        {!nested && comment.replies?.map((item) => render(item, true))}
      </div>
    </article>
  );
  return (
    <section className="comments">
      <div className="section-heading">
        <h2>प्रतिक्रिया ({comments.length})</h2>
      </div>
      {notice && (
        <div className="reader-notice" role={notice.error ? "alert" : "status"}>
          <span>{notice.text}</span>
          <button
            type="button"
            aria-label="सूचना बन्द गर्नुहोस्"
            onClick={() => setNotice(null)}
          >
            ×
          </button>
        </div>
      )}
      {signedIn ? (
        <form onSubmit={submit}>
          {reply && (
            <p>
              {reply.user.name} लाई जवाफ{" "}
              <button type="button" onClick={() => setReply(null)}>
                रद्द गर्नुहोस्
              </button>
            </p>
          )}
          <label htmlFor="comment">आफ्नो प्रतिक्रिया लेख्नुहोस्</label>
          <textarea
            required
            minLength={2}
            maxLength={2000}
            id="comment"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="मर्यादित र विषयसँग सम्बन्धित प्रतिक्रिया लेख्नुहोस्..."
          />
          <div className="comment-actions">
            <small>प्रतिक्रिया सम्पादकीय स्वीकृतिपछि मात्र सार्वजनिक हुन्छ।</small>
            <button type="submit" disabled={busy}>
              {busy ? "पठाउँदैछ…" : "प्रतिक्रिया पठाउनुहोस्"}
            </button>
          </div>
        </form>
      ) : (
        <p>
          प्रतिक्रिया दिन <Link href="/login">लगइन गर्नुहोस्</Link> वा{" "}
          <Link href="/register">नयाँ खाता बनाउनुहोस्</Link>।
        </p>
      )}
      <div className="comment-list">
        {comments.map((comment) => render(comment))}
      </div>
    </section>
  );
}
