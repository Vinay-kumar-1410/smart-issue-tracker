import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/adminService';

export default function NotificationsPage({ onRefreshNotifications }) {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  const load = async () => {
    const data = await adminService.getNotifications();
    setItems(data);
    if (onRefreshNotifications) onRefreshNotifications();
  };

  useEffect(() => {
    load();
  }, []);

  const handleOpen = async (n) => {
    if (!n.read) {
      await adminService.markNotificationRead(n.id);
    }
    if (n.issueId) {
      navigate(`/issues/${n.issueId}`);
    } else {
      load();
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '800px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="fw-bold mb-0">Notifications</h3>
        {items.some((n) => !n.read) && (
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => adminService.markAllNotificationsRead().then(load)}
          >
            Mark All as Read
          </button>
        )}
      </div>

      <div className="card shadow-sm border-0">
        {items.length === 0 ? (
          <div className="p-4 text-center text-muted">You have no notifications yet.</div>
        ) : (
          <div className="list-group list-group-flush">
            {items.map((n) => (
              <button
                key={n.id}
                className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${!n.read ? 'bg-light fw-semibold' : ''}`}
                onClick={() => handleOpen(n)}
              >
                <div>
                  <div>{n.message}</div>
                  <small className="text-muted">{new Date(n.createdAt).toLocaleString()}</small>
                </div>
                {!n.read && <span className="badge bg-primary">New</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}