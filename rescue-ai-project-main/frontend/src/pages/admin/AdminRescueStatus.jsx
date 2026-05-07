import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../modules/admin/AdminLayout.jsx";
import api from "../../api/axios.js";

const AdminRescueStatus = () => {
  const [statusCounts, setStatusCounts] = useState({});
  const [teams, setTeams] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [statusRes, teamsRes] = await Promise.all([
        api.get("/dashboard/rescue-status"),
        api.get("/teams"),
      ]);
      setStatusCounts(statusRes.data || {});
      setTeams(teamsRes.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load rescue status.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AdminLayout
      title="Rescue Team Status"
      action={<button className="btn" onClick={load}>Refresh</button>}
    >
      {error && <div className="card">{error}</div>}
      <div className="grid grid-3">
        {Object.entries(statusCounts).map(([key, value]) => (
          <div key={key} className="card">
            <div className="muted">{key}</div>
            <div style={{ fontSize: "22px", fontWeight: 700 }}>{value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: "16px" }}>
        <h4 style={{ marginTop: 0 }}>Team List</h4>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Capacity</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            {teams.map((t) => (
              <tr key={t._id}>
                <td>{t.name}</td>
                <td>{t.status}</td>
                <td>{t.capacity ?? "n/a"}</td>
                <td>
                  {t.currentLocation?.coordinates
                    ? t.currentLocation.coordinates.join(", ")
                    : "n/a"}
                </td>
              </tr>
            ))}
            {!teams.length && (
              <tr>
                <td colSpan="4" className="muted">
                  No teams available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminRescueStatus;
