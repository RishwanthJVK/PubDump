import { useEffect, useState } from "react";
import { fetchAuthors } from "../api/authors";
import { createPublication, fetchPublications } from "../api/publications";
import PageHeader from "../components/common/PageHeader";
import { useAuth } from "../context/AuthContext";

const emptyAuthor = {
  authorId: "",
  authorOrder: 1,
  correspondingAuthor: "N",
  contributionNote: "",
};


const emptyCitation = {
  citedPublicationId: "",
  citationContext: "",
};

const emptyForm = {
  title: "",
  abstractText: "",
  publicationYear: new Date().getFullYear(),
  publicationDate: "",
  publicationType: "JOURNAL",
  venueName: "",
  doi: "",
  isbn: "",
  languageCode: "en",
  authors: [{ ...emptyAuthor }],
  citations: [{ ...emptyCitation }],
  link: "",
};

function AddPublicationPage() {
  const { user } = useAuth();
  const [authors, setAuthors] = useState([]);
  const [publications, setPublications] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [submittedTitle, setSubmittedTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });

  useEffect(() => {
    Promise.all([fetchAuthors(), fetchPublications()])
      .then(([authorRows, publicationRows]) => {
        setAuthors(authorRows);
        setPublications(publicationRows);
      })
      .catch(() => {
        setAuthors([]);
        setPublications([]);
      });
  }, []);

  const updateArrayItem = (key, index, field, value) => {
    setForm((current) => ({
      ...current,
      [key]: current[key].map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item)),
    }));
  };

  const addRow = (key, emptyValue) => {
    setForm((current) => ({
      ...current,
      [key]: [...current[key], { ...emptyValue }],
    }));
  };

  const removeRow = (key, index) => {
    setForm((current) => ({
      ...current,
      [key]: current[key].filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      if (form.doi && !form.doi.match(/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/)) {
        setError("DOI must properly follow standard format (e.g., 10.1000/xyz123)");
        return;
      }
      const activeAuthors = form.authors.filter((item) => item.authorId);
      const orders = activeAuthors.map(a => Number(a.authorOrder));
      if (new Set(orders).size !== orders.length) {
        setError("Author orders must be unique. Two authors cannot share the same order number.");
        return;
      }
      // 1. Submit to backend
      await createPublication({
        ...form,
        publicationYear: Number(form.publicationYear),
        authors: form.authors
          .filter((item) => item.authorId)
          .map((item) => ({
            ...item,
            authorId: Number(item.authorId),
            authorOrder: Number(item.authorOrder),
          })),
        keywords: [],
        citations: form.citations
          .filter((item) => item.citedPublicationId)
          .map((item) => ({
            ...item,
            citedPublicationId: Number(item.citedPublicationId),
          })),
      }, user?.authorId);
      setSubmittedTitle(form.title);
      setSubmitted(true);
      setForm({ ...emptyForm });
    } catch (err) {
      console.error("Publication error details:", err);
      // DISPLAY THE SPECIFIC MESSAGE FROM THE SERVER (e.g. "Duplicate DOI" or "Date/Year mismatch")
      setError(err.message || "Failed to create publication. Please check the data.");
    } finally {
      setLoading(false);
    }
  };

  // ── Success screen ──────────────────────────────────
  if (submitted) {
    return (
      <div className="page-stack">
        <PageHeader title="Publication Submitted" description="" />
        <div className="panel" style={{ textAlign: "center", padding: "3rem 2rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
          <h2 style={{ fontSize: "1.4rem", fontWeight: 700, color: "#0f172a", margin: "0 0 0.5rem" }}>Publication Added</h2>
          <p style={{ color: "#64748b", margin: "0 0 0.25rem" }}>
            <strong>"{submittedTitle}"</strong> has been submitted.
          </p>
          <p style={{ color: "#64748b", margin: "0 0 2rem", fontSize: "0.9rem" }}>
            Status is <strong>Pending</strong> — awaiting admin approval.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button
              className="button primary"
              onClick={() => setSubmitted(false)}
            >
              Add Another Publication
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Add Publication"
        description="Submit your publication with author mapping, keywords, citations, and the publication PDF."
      />

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Title
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </label>
          <label>
            Publication Year
            <input
              type="number"
              min="1900"
              max="2100"
              value={form.publicationYear}
              onChange={(e) => setForm({ ...form, publicationYear: e.target.value })}
              required
            />
          </label>
          <label>
            Publication Date
            <input
              type="date"
              value={form.publicationDate}
              onChange={(e) => setForm({ ...form, publicationDate: e.target.value })}
            />
          </label>
          <label>
            Type
            <select value={form.publicationType} onChange={(e) => setForm({ ...form, publicationType: e.target.value })}>
              {["JOURNAL", "CONFERENCE", "BOOK", "THESIS", "REPORT", "PREPRINT", "OTHER"].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label>
            Venue
            <input value={form.venueName} onChange={(e) => setForm({ ...form, venueName: e.target.value })} />
          </label>
          <label>
            DOI
            <input value={form.doi} onChange={(e) => setForm({ ...form, doi: e.target.value })} />
          </label>
        </div>

        <label className="full-width">
          Abstract
          <textarea
            rows="5"
            value={form.abstractText}
            onChange={(e) => setForm({ ...form, abstractText: e.target.value })}
          />
        </label>

        {/* Link Input */}
        <div className="full-width" style={{ marginTop: "0.5rem" }}>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.5rem", fontSize: "0.9rem", color: "#374151" }}>
            Publication Link
          </label>
          <input
            type="url"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
            placeholder="https://doi.org/10.1000/xyz..."
            style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #d1d5db" }}
          />
        </div>

        <div className="section-heading">
          <h3>Authors</h3>
          <button type="button" className="button secondary" onClick={() => addRow("authors", emptyAuthor)}>
            Add Author Row
          </button>
        </div>
        <div className="stack-list">
          {form.authors.map((item, index) => (
            <div className="nested-card" key={`author-${index}`} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => removeRow("authors", index)}
                title="Remove row"
                style={{ position: "absolute", top: "0.75rem", right: "0.75rem", background: "transparent", border: "none", cursor: "pointer", color: "#e11d48", fontSize: "1.1rem", lineHeight: 1, padding: "2px 6px", borderRadius: "6px" }}
              >✕</button>
              <div className="form-grid">
                <label>
                  Author
                  <select value={item.authorId} onChange={(e) => updateArrayItem("authors", index, "authorId", e.target.value)}>
                    <option value="">Select author</option>
                    {authors.map((author) => (
                      <option key={author.AUTHOR_ID} value={author.AUTHOR_ID}>
                        {author.FULL_NAME}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Author Order
                  <input
                    type="number"
                    min="1"
                    value={item.authorOrder}
                    onChange={(e) => updateArrayItem("authors", index, "authorOrder", e.target.value)}
                  />
                </label>
                <label>
                  Corresponding
                  <select
                    value={item.correspondingAuthor}
                    onChange={(e) => updateArrayItem("authors", index, "correspondingAuthor", e.target.value)}
                  >
                    <option value="Y">Yes</option>
                    <option value="N">No</option>
                  </select>
                </label>
                <label>
                  Contribution Note
                  <input
                    value={item.contributionNote}
                    onChange={(e) => updateArrayItem("authors", index, "contributionNote", e.target.value)}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        <div className="section-heading">
          <h3>Citations</h3>
          <button type="button" className="button secondary" onClick={() => addRow("citations", emptyCitation)}>
            Add Citation
          </button>
        </div>
        <div className="stack-list">
          {form.citations.map((item, index) => (
            <div className="nested-card" key={`citation-${index}`} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => removeRow("citations", index)}
                title="Remove citation"
                style={{ position: "absolute", top: "0.75rem", right: "0.75rem", background: "transparent", border: "none", cursor: "pointer", color: "#e11d48", fontSize: "1.1rem", lineHeight: 1, padding: "2px 6px", borderRadius: "6px" }}
              >✕</button>
              <div className="form-grid">
                <label>
                  Cited Publication
                  <select
                    value={item.citedPublicationId}
                    onChange={(e) => updateArrayItem("citations", index, "citedPublicationId", e.target.value)}
                  >
                    <option value="">Select publication</option>
                    {publications.map((publication) => (
                      <option key={publication.PUBLICATION_ID} value={publication.PUBLICATION_ID}>
                        {publication.TITLE}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="full-width">
                  Citation Context
                  <input
                    value={item.citationContext}
                    onChange={(e) => updateArrayItem("citations", index, "citationContext", e.target.value)}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>

        {error ? <p className="error-text">{error}</p> : null}

        <button className="button primary" disabled={loading}>
          {loading ? "Saving..." : "Submit Publication"}
        </button>
      </form>
    </div>
  );
}

export default AddPublicationPage;
