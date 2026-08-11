import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  orderBy, 
  setDoc 
} from "firebase/firestore";
import { db } from "../firebase";
import { DiagnosisResult, FieldNote, ChatMessage } from "../types";

// Save a Leaf Diagnosis Report to Firestore
export async function saveDiagnosisToFirestore(userId: string, diagnosis: DiagnosisResult) {
  const diagnosesRef = collection(db, "users", userId, "diagnoses");
  const docData = {
    disease: diagnosis.disease,
    scientificName: diagnosis.scientificName,
    crop: diagnosis.crop,
    severity: diagnosis.severity,
    confidence: diagnosis.confidence,
    symptoms: diagnosis.symptoms || [],
    recommendation: diagnosis.recommendation,
    imagePreview: diagnosis.imagePreview || "",
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(diagnosesRef, docData);
  return { id: docRef.id, ...docData };
}

// Fetch all saved diagnoses for user
export async function getSavedDiagnoses(userId: string): Promise<DiagnosisResult[]> {
  try {
    const diagnosesRef = collection(db, "users", userId, "diagnoses");
    const q = query(diagnosesRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<DiagnosisResult, 'id'>),
    }));
  } catch (error) {
    console.error("Error getting diagnoses:", error);
    return [];
  }
}

// Delete a saved diagnosis
export async function deleteDiagnosisFromFirestore(userId: string, diagnosisId: string) {
  const docRef = doc(db, "users", userId, "diagnoses", diagnosisId);
  await deleteDoc(docRef);
}

// Save Field Note
export async function addFieldNoteToFirestore(userId: string, note: string, locationName: string) {
  const notesRef = collection(db, "users", userId, "field_notes");
  const docData = {
    note,
    locationName,
    createdAt: new Date().toISOString(),
  };
  const docRef = await addDoc(notesRef, docData);
  return { id: docRef.id, ...docData };
}

// Get Field Notes
export async function getFieldNotes(userId: string): Promise<FieldNote[]> {
  try {
    const notesRef = collection(db, "users", userId, "field_notes");
    const q = query(notesRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<FieldNote, 'id'>),
    }));
  } catch (error) {
    console.error("Error getting field notes:", error);
    return [];
  }
}

// Delete Field Note
export async function deleteFieldNoteFromFirestore(userId: string, noteId: string) {
  const docRef = doc(db, "users", userId, "field_notes", noteId);
  await deleteDoc(docRef);
}

// Save Chat Thread
export async function saveChatThreadToFirestore(userId: string, title: string, messages: ChatMessage[]) {
  const chatsRef = collection(db, "users", userId, "chats");
  const docData = {
    title,
    messages: messages.map(m => ({ role: m.role, content: m.content, timestamp: m.timestamp })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const docRef = await addDoc(chatsRef, docData);
  return { id: docRef.id, ...docData };
}

// Get Saved Chat Threads
export async function getSavedChats(userId: string) {
  try {
    const chatsRef = collection(db, "users", userId, "chats");
    const q = query(chatsRef, orderBy("updatedAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  } catch (error) {
    console.error("Error getting saved chats:", error);
    return [];
  }
}
