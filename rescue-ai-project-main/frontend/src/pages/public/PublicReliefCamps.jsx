import { useCallback, useEffect, useState } from "react";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import { fetchReliefCamps } from "../../api/donation.api.js";

const PublicReliefCamps = () => {
  const [camps, setCamps] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await fetchReliefCamps();
      setCamps(data || []);
    } catch (err) {
      setError("Failed to load relief camps.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <PublicLayout>
      {error && <div className="card">{error}</div>}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Nearby Relief Camps</h3>
        <ul className="muted">
          {camps.map((c) => (
            <li key={c._id} style={{ marginBottom: "8px" }}>
              <strong>{c.name}</strong> — {c.status} (Capacity {c.capacity})
            </li>
          ))}
          {!camps.length && <li>No camps available.</li>}
        </ul>
      </div>
    </PublicLayout>
  );
};

export default PublicReliefCamps;
