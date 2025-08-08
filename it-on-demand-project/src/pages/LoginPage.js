import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';

/**
 * Login page for all user roles. Once authenticated the user is
 * redirected to an appropriate dashboard based on their role. Errors
 * returned from Firebase are displayed to the user.
 */
function LoginPage() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  // When the user profile updates, redirect them to their role based page.
  React.useEffect(() => {
    if (userProfile) {
      switch (userProfile.role) {
        case 'technician':
          navigate('/technician');
          break;
        case 'admin':
          navigate('/admin');
          break;
        default:
          navigate('/request');
      }
    }
  }, [userProfile, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await loginUser(email, password);
      // The AuthContext will handle profile fetch and redirect via effect above.
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        <button type="submit">Login</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p>
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  );
}

export default LoginPage;