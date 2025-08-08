import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createWorkOrder, logoutUser } from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';

/**
 * Customer request page allows logged in customers to submit new work
 * orders. They can provide a description of the IT problem and a
 * location (or other details). Submitted jobs are stored in Firestore
 * with a `pending` status until assigned by an admin.
 */
function CustomerRequestPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createWorkOrder(currentUser.uid, { description, location });
      setMessage('Your request has been submitted successfully!');
      setDescription('');
      setLocation('');
    } catch (err) {
      setError(err.message);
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
      <h2>Request IT Support</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your issue"
          required
        />
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location"
          required
        />
        <button type="submit">Submit Request</button>
      </form>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default CustomerRequestPage;