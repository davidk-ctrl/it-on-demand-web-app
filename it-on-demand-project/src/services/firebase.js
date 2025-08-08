// Utility functions that wrap Firebase Authentication and Firestore calls.
// This file centralises all interactions with the backend so pages can
// remain focused on UI and business logic.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  setDoc,
  updateDoc,
  getDocs,
  getDoc,
  query,
  where
} from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

/**
 * Registers a new user in Firebase Authentication and stores additional
 * profile information in the Firestore `users` collection. The user role
 * should be one of `customer`, `technician`, or `admin`. Additional
 * fields (e.g. name, phone) can be supplied via `additionalData`.
 */
export const registerUser = async (email, password, role, additionalData = {}) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const userId = cred.user.uid;
  await setDoc(doc(db, 'users', userId), {
    uid: userId,
    email,
    role,
    status: role === 'technician' ? 'available' : '',
    ...additionalData
  });
  return cred.user;
};

/**
 * Signs in an existing user using email and password.
 */
export const loginUser = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

/**
 * Signs the current user out.
 */
export const logoutUser = () => {
  return signOut(auth);
};

/**
 * Fetches a user profile from the Firestore `users` collection.
 */
export const fetchUserProfile = async (uid) => {
  const docRef = doc(db, 'users', uid);
  const snap = await getDoc(docRef);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

/**
 * Creates a new work order in the Firestore `work_orders` collection. The
 * `details` object can include fields such as `description`, `location`,
 * and any custom data required by your business logic. The work order
 * initially has a `pending` status and no assigned technician.
 */
export const createWorkOrder = async (customerId, details) => {
  const ref = await addDoc(collection(db, 'work_orders'), {
    customerId,
    ...details,
    status: 'pending',
    assignedTo: null,
    createdAt: Date.now()
  });
  return ref.id;
};

/**
 * Assigns a work order to a technician and updates its status to
 * `assigned`. The technician is identified by their user ID.
 */
export const assignWorkOrder = async (workOrderId, technicianId) => {
  const workOrderRef = doc(db, 'work_orders', workOrderId);
  await updateDoc(workOrderRef, {
    assignedTo: technicianId,
    status: 'assigned'
  });
};

/**
 * Updates the status of a work order. Valid statuses might include
 * `pending`, `assigned`, `in_progress`, and `completed`. This function
 * does not enforce allowed transitions; validation should be handled
 * elsewhere.
 */
export const updateWorkOrderStatus = async (workOrderId, status) => {
  const workOrderRef = doc(db, 'work_orders', workOrderId);
  await updateDoc(workOrderRef, {
    status
  });
};

/**
 * Retrieves all work orders assigned to a specific technician.
 */
export const getWorkOrdersForTechnician = async (technicianId) => {
  const q = query(
    collection(db, 'work_orders'),
    where('assignedTo', '==', technicianId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Retrieves all work orders that are currently unassigned. Admins can use
 * this list to route jobs to available technicians.
 */
export const getUnassignedWorkOrders = async () => {
  const q = query(
    collection(db, 'work_orders'),
    where('assignedTo', '==', null)
  );
  const snap = await getDocs(q);
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Retrieves the complete list of technicians registered in the system.
 */
export const getAllTechnicians = async () => {
  const q = query(collection(db, 'users'), where('role', '==', 'technician'));
  const snap = await getDocs(q);
  return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Updates the status of a technician in the `users` collection. Example
 * statuses include `available`, `on_job`, and `offline`. This status is
 * separate from the work order status and helps admins see technician
 * availability.
 */
export const updateTechnicianStatus = async (technicianId, status) => {
  const userRef = doc(db, 'users', technicianId);
  await updateDoc(userRef, { status });
};