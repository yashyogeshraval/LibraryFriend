import { db } from "../lib/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";

import { withTimeout } from "./withTimeout";

export const fetchNote = async (bookKey, uid) => {
  try {
    const snapshot = await getDoc(doc(db, "notes", `${bookKey}_${uid}`));
    return snapshot.exists() ? snapshot.data().text : null;
  } catch (error) {
    throw new Error(`Error fetching note: ${error.message}`);
  }
};

export const fetchMyNotes = async (uid) => {
  try {
    const q = query(collection(db, "notes"), where("userId", "==", uid));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    throw new Error(`Error fetching notes: ${error.message}`);
  }
};

export const saveNote = async (bookKey, user, book, text) => {
  try {
    if (!text.trim()) {
      await withTimeout(deleteDoc(doc(db, "notes", `${bookKey}_${user.uid}`)));
      return;
    }

    await withTimeout(
      setDoc(doc(db, "notes", `${bookKey}_${user.uid}`), {
        bookKey: bookKey,
        userId: user.uid,
        title: book.title,
        authors: book.authors ?? "",
        text: text.trim(),
        updatedAt: new Date().toISOString(),
      }),
    );
  } catch (error) {
    throw new Error(`Error saving note: ${error.message}`);
  }
};
