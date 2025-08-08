import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getWorkOrdersForTechnician,
  getUnassignedWorkOrders,
  assignWorkOrder,
  updateWorkOrderStatus,
  updateTechnicianStatus,
  logoutUser
} from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';

/**
 * Technician dashboard lists current work orders assigned to the
 * technician as well as available jobs that they may accept. Technicians
 * can update their status (available, on job, offline) and mark
 * assignments as completed when finished. This page polls Firestore
 * periodically for fresh data; in a production app you might use
 * Firestore listeners or SWR for real‑time updates.
 */
function TechnicianDashboard() {
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [status, setStatus] = useState(userProfile?.status || 'available');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!currentUser) return;
    try {
      const assigned = await getWorkOrdersForTechnician(currentUser.uid);
      const available = await getUnassignedWorkOrders();
      setAssignedOrders(assigned);
      setAvailableOrders(available);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch work orders');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchOrders();
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [currentUser, fetchOrders]);

  const handleAccept = async (orderId) => {
    try {
      await assignWorkOrder(orderId, currentUser.uid);
      await updateTechnicianStatus(currentUser.uid, 'on_job');
      setStatus('on_job');
      await fetchOrders();
    } catch (err) {
      console.error(err);
      setError('Failed to accept job');
    }
  };

  const handleComplete = async (orderId) => {
    try {
      await updateWorkOrderStatus(orderId, 'completed');
      await updateTechnicianStatus(currentUser.uid, 'available');
      setStatus('available');
      await fetchOrders();
    } catch (err) {
      console.error(err);
      setError('Failed to mark job complete');
    }
  };

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    try {
      await updateTechnicianStatus(currentUser.uid, newStatus);
    } catch (err) {
      console.error(err);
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
      <h2>Technician Dashboard</h2>
      <div>
        <label>Status:&nbsp;</label>
        <select value={status} onChange={handleStatusChange}>
          <option value="available">Available</option>
          <option value="on_job">On Job</option>
          <option value="offline">Offline</option>
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading orders...</p>
      ) : (
        <>
          <h3>Your Work Orders</h3>
          <ul className="dashboard-list">
            {assignedOrders.length === 0 && <li>No assigned jobs</li>}
            {assignedOrders.map((order) => (
              <li key={order.id} className="dashboard-item">
                <strong>Description:</strong> {order.description || 'N/A'}<br />
                <strong>Location:</strong> {order.location || 'N/A'}<br />
                <strong>Status:</strong> {order.status}<br />
                {order.status !== 'completed' && (
                  <button onClick={() => handleComplete(order.id)}>
                    Mark Completed
                  </button>
                )}
              </li>
            ))}
          </ul>
          <h3>Available Jobs</h3>
          <ul className="dashboard-list">
            {availableOrders.length === 0 && <li>No available jobs</li>}
            {availableOrders.map((order) => (
              <li key={order.id} className="dashboard-item">
                <strong>Description:</strong> {order.description || 'N/A'}<br />
                <strong>Location:</strong> {order.location || 'N/A'}<br />
                <button onClick={() => handleAccept(order.id)}>Accept</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default TechnicianDashboard;