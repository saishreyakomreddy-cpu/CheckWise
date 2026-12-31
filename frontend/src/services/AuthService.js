// src/services/authService.js

import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "./Firebase"; // Make sure the firebase service is initialized here

// Register a new user
export const registerUser = async (email, password) => {
  const authInstance = getAuth();
  try {
    const userCredential = await createUserWithEmailAndPassword(authInstance, email, password);
    const user = userCredential.user; // Firebase user object
    console.log("User registered:", user);
    return user;
  } catch (error) {
    console.error("Registration Error:", error.message);
    throw new Error(error.message); // You can handle specific errors or return custom messages
  }
};

// Log in an existing user
export const loginUser = async (email, password) => {
  const authInstance = getAuth();
  try {
    const userCredential = await signInWithEmailAndPassword(authInstance, email, password);
    const user = userCredential.user; // Firebase user object
    console.log("User logged in:", user);
    return user;
  } catch (error) {
    console.error("Login Error:", error.message);
    throw new Error(error.message); // You can handle specific errors or return custom messages
  }
};

// Log out the current user
export const logoutUser = async () => {
  const authInstance = getAuth();
  try {
    await signOut(authInstance);
    console.log("User logged out");
  } catch (error) {
    console.error("Logout Error:", error.message);
    throw new Error(error.message); // Handle logout error
  }
};
