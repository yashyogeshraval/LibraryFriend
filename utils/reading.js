import { db } from "../lib/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";

import { withTimeout } from "./withTimeout";

export const READING_STATUSES = [
  { value: "want", label: "Want to Read", icon: "bookmark-outline" },
  { value: "reading", label: "Reading", icon: "book-open-page-variant" },
  { value: "finished", label: "Finished", icon: "check-circle-outline" },
];

export const fetchMyReading = async (uid) => {
  try {
    const q = query(collection(db, "reading"), where("userId", "==", uid));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.metadata.fromCache) {
      throw new Error("You're offline.");
    }

    return querySnapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    throw new Error(`Error fetching reading: ${error.message}`);
  }
};

export const saveReading = async (record) => {
  try {
    await withTimeout(
      setDoc(doc(db, "reading", `${record.bookKey}_${record.userId}`), record),
    );
  } catch (error) {
    throw new Error(`Error saving reading: ${error.message}`);
  }
};

export const deleteReading = async (bookKey, uid) => {
  try {
    await withTimeout(deleteDoc(doc(db, "reading", `${bookKey}_${uid}`)));
  } catch (error) {
    throw new Error(`Error deleting reading: ${error.message}`);
  }
};
