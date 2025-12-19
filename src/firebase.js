// Import Firebase functions
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  onSnapshot,
  query,
  orderBy
} from "firebase/firestore";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBaeEEvyV6fOPRzWXjr44XyC2Z3oialklw",
  authDomain: "crisis-connect-cc9ec.firebaseapp.com",
  projectId: "crisis-connect-cc9ec",
  storageBucket: "crisis-connect-cc9ec.firebasestorage.app",
  messagingSenderId: "676663919388",
  appId: "1:676663919388:web:347e2d7f0a37c8242af0d9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Reference to helpRequests collection
export const helpRequestsRef = collection(db, "helpRequests");


export const volunteersRef = collection(db, "volunteers");

export const registerVolunteer = async (volunteerData) => {
  try {
    const docRef = await addDoc(volunteersRef, {
      ...volunteerData,
      createdAt: new Date(),
      timestamp: Date.now(),
      registeredAt: Date.now(),
      status: "active" // default status
    });

    return { id: docRef.id, ...volunteerData };
  } catch (error) {
    console.error("Error registering volunteer:", error);
    throw error;
  }
};

export const subscribeToVolunteers = (callback) => {
  const q = query(volunteersRef, orderBy("registeredAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const volunteers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(volunteers);
  });
};


export const getVolunteers = async () => {
  try {
    const q = query(volunteersRef, orderBy("registeredAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching volunteers:", error);
    return [];
  }
};
export const updateVolunteerStatus = async (volunteerId, newStatus) => {
  try {
    const volunteerDoc = doc(db, "volunteers", volunteerId);
    await updateDoc(volunteerDoc, {
      status: newStatus,
      updatedAt: Date.now()
    });
  } catch (error) {
    console.error("Error updating volunteer:", error);
    throw error;
  }
};

// Add a new help request
export const addHelpRequest = async (requestData) => {
  try {
    const docRef = await addDoc(helpRequestsRef, {
      ...requestData,
      createdAt: new Date(),
      timestamp: Date.now()
    });
    return { id: docRef.id, ...requestData };
  } catch (error) {
    console.error("Error adding request:", error);
    throw error;
  }
};

// Get all help requests
export const getHelpRequests = async () => {
  try {
    const q = query(helpRequestsRef, orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error getting requests:", error);
    return [];
  }
};

// Update request status
export const updateHelpRequestStatus = async (requestId, newStatus) => {
  try {
    const requestDoc = doc(db, "helpRequests", requestId);

    await updateDoc(requestDoc, {
      status: newStatus,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error("Error updating request:", error);
    throw error;
  }
};

// Real-time listener
export const subscribeToHelpRequests = (callback) => {
  const q = query(helpRequestsRef, orderBy("timestamp", "desc"));

  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(requests);
  });
};

// Export database
export default db;
