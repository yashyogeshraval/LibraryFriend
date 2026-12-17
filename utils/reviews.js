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

export const fetchReviews = async (bookKey) => {
  try {
    const q = query(collection(db, "reviews"), where("bookKey", "==", bookKey));
    const querySnapshot = await getDocs(q);
    const fetchedReviews = querySnapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    return fetchedReviews.sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  } catch (error) {
    throw new Error(`Error fetching reviews: ${error.message}`);
  }
};

export const saveReview = async (bookKey, user, rating, text) => {
  const now = new Date().toISOString();

  try {
    await setDoc(doc(db, "reviews", `${bookKey}_${user.uid}`), {
      bookKey: bookKey,
      userId: user.uid,
      displayName: user.displayName || "A reader",
      rating: rating,
      text: text.trim(),
      updatedAt: now,
    });
  } catch (error) {
    throw new Error(`Error saving review: ${error.message}`);
  }
};

export const deleteReview = async (bookKey, uid) => {
  try {
    await deleteDoc(doc(db, "reviews", `${bookKey}_${uid}`));
  } catch (error) {
    throw new Error(`Error deleting review: ${error.message}`);
  }
};
