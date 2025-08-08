import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getUnassignedWorkOrders,
  getAllTechnicians,
  assignWorkOrder,
  logoutUser
} from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';

/**
 * Admin dashboard provides tools for routing work orders to technicians.
 * It displays all unassigned work orders along with a dropdown list of
 * available technicians. Admins can assign jobs to technicians and
 * update their status. Completed jobs will automatically fall out of
 * this list. A real application might offer additional features such
 * as viewing all work orders or analytics.
 */
function AdminDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [workOrders, setWorkOrders] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const orders = await getUnassignedWorkOrders();
      const techs = await getAllTechnicians();
      setWorkOrders(orders);
      setTechnicians(techs);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const handleAssign = async (orderId, technicianId) => {
    try {
      await assignWorkOrder(orderId, technicianId);
      await fetchData();
    } catch (err) {
      console.error(err);
      setError('Failed to assign job');
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  return (
    <div className="container">
      <div className="nav">
        <button onClick={handleLogout}>Logout</button>
      </div>
      <h2>Admin Dashboard</h2>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading orders...</p>
      ) : (
        <>
          <h3>Unassigned Work Orders</h3>
          <ul className="dashboard-list">
            {workOrders.length === 0 && <li>No unassigned jobs</li>}
            {workOrders.map((order) => (
              <li key={order.id} className="dashboard-item">
                <strong>Description:</strong> {order.description || 'N/A'}<br />
                <strong>Location:</strong> {order.location || 'N/A'}<br />
                <label htmlFor={`tech-${order.id}`}>Assign to:&nbsp;</label>
                <select
                  id={`tech-${order.id}`}
                  onChange={(e) => handleAssign(order.id, e.target.value)}
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select technician
                  </option>
                  {technicians.map((tech) => (
                    <option key={tech.id} value={tech.id}>
                      {tech.email} ({tech.status})
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;