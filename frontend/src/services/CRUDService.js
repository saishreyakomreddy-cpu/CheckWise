import { db } from "./Firebase";
import { collection,getDoc ,getDocs, doc, updateDoc, deleteDoc, setDoc } from "firebase/firestore";
import { auth } from "./Firebase";  // Import auth from Firebase to get the current user

// Create a new document in a specific collection with a custom ID
export const createDocument = async (collectionName, customId, data) => {
  try {
    const docRef = doc(db, collectionName, customId.trim()); // Use customId instead of letting Firestore auto-generate
    await setDoc(docRef, data);  // Use setDoc to create or overwrite the document with the given custom ID
    return docRef.id;  // Return the custom ID
  } catch (error) {
    console.error("Error adding document: ", error);
    throw error;
  }
};

// Read all documents from a specific collection
export const readDocuments = async (collectionName) => {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const documents = [];
    querySnapshot.forEach((doc) => {
      documents.push({ id: doc.id, ...doc.data() });
    });
    return documents;
  } catch (error) {
    console.error("Error reading documents: ", error);
    throw error;
  }
};

// Update a specific document in a collection
export const updateDocument = async (collectionName, id, updatedData) => {
  try {
    const docRef = doc(db, collectionName, id);
    await updateDoc(docRef, updatedData);
  } catch (error) {
    console.error("Error updating document: ", error);
    throw error;
  }
};

// Delete a specific document from a collection
export const deleteDocument = async (collectionName, id) => {
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting document: ", error);
    throw error;
  }
};

// Fetch the current user data based on their UID
export const getUserDataByUID = async () => {
  try {

    const currentUser = auth.currentUser;

    if (currentUser) {
      const userId = currentUser.email;; // Get the current user's UID
      // Fetch the user data from Firestore using the UID
      const documents = await readDocuments('users');
      const userDoc = documents.find((doc) =>  doc.email === userId);

      if (userDoc) {
        return userDoc;  // Return the user document if found
      } else {
        console.log('User not found in the database.');
        return null;
      }
    } else {
      console.log('No user is logged in.');
      return null;
    }
  } catch (error) {
    console.error('Error fetching current user data:', error);
    throw error;
  }
};
// Read a single document by its ID from a specific collection
export const readDocumentById = async (collectionName, id) => {
  try {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log("No such document!");
      return null;
    }
  } catch (error) {
    console.error("Error reading document by ID:", error);
    throw error;
  }
};
