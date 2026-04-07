import React, { useMemo, useState } from "react";
import API_BASE from "./config";
import "./App.css";

// const API_BASE = "http://localhost:5000";

export default function VisionLabelsUploader() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);

  const canSubmit = useMemo(() => !!file && !loading, [file, loading]);

  const onPickFile = (e) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setResults(null);
    setError("");

    if (f) {
      const url = URL.createObjectURL(f);
      setPreviewUrl(url);
    } else {
      setPreviewUrl("");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError("");
    setResults(null);

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch(`${API_BASE}/api/vision/labels`, {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Request failed (${res.status}). ${text}`);
      }

      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError(err?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vision">
      <h2 className="vision__title">Vision Labels</h2>

      <form onSubmit={onSubmit} className="vision__form">
        <input
          className="vision__file"
          type="file"
          accept="image/*"
          onChange={onPickFile}
        />

        {previewUrl && (
          <img className="vision__preview" src={previewUrl} alt="preview" />
        )}

        <button className="vision__button" type="submit" disabled={!canSubmit}>
          {loading ? "Analyzing..." : "Upload & Analyze"}
        </button>
      </form>

      {error && (
        <div className="vision__error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {results && (
        <div className="vision__results">
          <Candidates title="Type candidates" items={results.typeCandidates} />
          <Candidates title="Make candidates" items={results.makeCandidates} />
          <Candidates title="Model candidates" items={results.modelCandidates} />
        </div>
      )}
    </div>
  );
}

function Candidates({ title, items }) {
  const arr = Array.isArray(items) ? items : [];

  return (
    <div className="candidates">
      <h3 className="candidates__title">{title}</h3>

      {arr.length === 0 ? (
        <div className="candidates__empty">No results</div>
      ) : (
        <ol className="candidates__list">
          {arr.map((x, i) => (
            <li className="candidates__item" key={`${title}-${i}`}>
              {typeof x === "string" ? x : JSON.stringify(x)}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}