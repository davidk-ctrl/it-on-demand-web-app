// React context responsible for tracking the authenticated user and their
// associated profile data. It listens for changes to the authentication
// state via onAuthStateChanged and fetches the user profile from
// Firestore when the user logs in. Components can consume this context
// to access the current user and their role without prop drilling.

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { fetchUserProfile } from '../services/firebase';

// Create the context and export a custom hook for convenience.
const AuthContext = createContext({
  currentUser: null,
  userProfile: null,
  loadingProfile: true
});

export const useAuth = () => useContext(AuthContext);

/**
 * Provider component that supplies the authenticated user and their
 * Firestore profile to consuming components. It ensures that children
 * render only after the authentication state has been determined.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    // Listen for changes to the authentication state.
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Fetch the user's profile from Firestore.
        try {
          const profile = await fetchUserProfile(user.uid);
          setUserProfile(profile);
        } catch (e) {
          console.error('Error fetching user profile:', e);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      setLoadingProfile(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, userProfile, loadingProfile }}>
      {children}
    </AuthContext.Provider>
  );
}