import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../modules/admin/AdminLayout.jsx";
import api from "../../api/axios.js";

const AdminReliefCamps = () => {
  const [camps, setCamps] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    lat: "",
    lng: "",
    capacity: "",
    status: "ACTIVE",
  });

  const load = useCallback(async () => {
    setError("");
    try {
      const { data } = await api.get("/relief-camps");
      setCamps(data || []);
    } catch (err) {
      setError("Failed to load relief camps.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/relief-camps", {
        name: form.name.trim(),
        location: {
          type: "Point",
          coordinates: [Number(form.lng), Number(form.lat)],
        },
        capacity: Number(form.capacity || 0),
        status: form.status,
      });
      setForm({ name: "", lat: "", lng: "", capacity: "", status: "ACTIVE" });
      load();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create camp.");
    }
  };

  return (
    <AdminLayout
      title="Relief Camp Management"
      action={<button className="btn" onClick={load}>Refresh</button>}
    >
      {error && <div className="card">{error}</div>}
      <div className="grid grid-2">
        <form className="card" onSubmit={handleSubmit}>
          <h4 style={{ marginTop: 0 }}>Create Relief Camp</h4>
          <input className="input" name="name" placeholder="Camp name" value={form.name} onChange={handleChange} required />
          <div className="grid grid-2" style={{ marginTop: "8px" }}>
            <input className="input" name="lat" placeholder="Latitude" value={form.lat} onChange={handleChange} required />
            <input className="input" name="lng" placeholder="Longitude" value={form.lng} onChange={handleChange} required />
          </div>
          <div className="grid grid-2" style={{ marginTop: "8px" }}>
            <input className="input" name="capacity" placeholder="Capacity" value={form.capacity} onChange={handleChange} />
            <select className="select" name="status" value={form.status} onChange={handleChange}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="FULL">FULL</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit" style={{ marginTop: "10px" }}>
            Create Camp
          </button>
        </form>

        <div className="card">
          <h4 style={{ marginTop: 0 }}>Existing Camps</h4>
          <ul className="muted">
            {camps.map((c) => (
              <li key={c._id} style={{ marginBottom: "8px" }}>
                <strong>{c.name}</strong> — {c.status} (Capacity {c.capacity})
              </li>
            ))}
            {!camps.length && <li>No camps available.</li>}
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminReliefCamps;
