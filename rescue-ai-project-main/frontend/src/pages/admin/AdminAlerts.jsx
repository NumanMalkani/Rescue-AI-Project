import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../modules/admin/AdminLayout.jsx";
import AlertCard from "../../components/AlertCard.jsx";
import { fetchActiveAlerts } from "../../api/alert.api.js";
import { useSocket } from "../../hooks/useSocket.js";

const AdminAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await fetchActiveAlerts();
      setAlerts(data || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load alerts.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useSocket({
  new_alert: load,
});
  return (
    <AdminLayout
      title="Live Alerts"
      action={<button className="btn" onClick={load}>Refresh</button>}
    >
      {error && <div className="card">{error}</div>}
      {alerts.length === 0 ? (
        <div className="card">No active alerts.</div>
      ) : (
        alerts.map((a) => <AlertCard key={a._id} alert={a} />)
      )}
    </AdminLayout>
  );
};

export default AdminAlerts;
