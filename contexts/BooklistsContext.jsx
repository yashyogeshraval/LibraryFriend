import { createContext, useState, useEffect } from "react";
import { useUser } from "../hooks/useUser";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { db } from "../lib/firebase";
import {
  setDoc,
  collection,
  getDocs,
  doc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";

import { mergeBooklists } from "../utils/mergeBooklists";
import { generateId } from "../utils/generateId";
import { getSyncStatus } from "../utils/getSyncStatus";
import { withTimeout } from "../utils/withTimeout";

export const BooklistsContext = createContext();

export const BooklistsProvider = ({ children }) => {
  const [booklists, setBooklists] = useState([]);

  const { user, deleteAccount, reauthenticate } = useUser();

  const BOOKLISTS_KEY = `LibraryFriend:${user?.uid}:booklists`;

  const [isLoaded, setIsLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadBooklistsFromStorage = async () => {
    if (!user?.uid) return;
    try {
      setIsLoaded(false);
      setBooklists([]);
      const storedBooklists =
        JSON.parse(await AsyncStorage.getItem(BOOKLISTS_KEY)) ?? [];
      setBooklists(storedBooklists);
    } catch (error) {
      console.error("Error loading booklists from storage:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveBooklistsToStorage = async () => {
    try {
      await AsyncStorage.setItem(BOOKLISTS_KEY, JSON.stringify(booklists));
    } catch (error) {
      console.error("Error saving to storage:", error);
    }
  };

  useEffect(() => {
    loadBooklistsFromStorage();
  }, [user?.uid]);

  useEffect(() => {
    if (user?.uid && isLoaded) {
      saveBooklistsToStorage();
    }
  }, [booklists, isLoaded]);

  const syncFromCloud = async () => {
    try {
      if (isLoaded && user?.uid) {
        setIsSyncing(true);
        const fetched = await fetchBooklists();
        const merged = mergeBooklists(booklists, fetched);
        setBooklists(merged);

        for (const booklist of merged) {
          if (getSyncStatus(booklist) !== "synced") {
            try {
              await saveBooklist(booklist);
            } catch (error) {
              console.error("Error pushing booklist to cloud:", error);
            }
          }
        }
      } else {
        return;
      }
    } catch (error) {
      console.error("Error syncing booklists from cloud:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    syncFromCloud();
  }, [user?.uid, isLoaded]);

  async function fetchBooklists() {
    if (!user?.uid) return [];

    try {
      const q = query(
        collection(db, "booklists"),
        where("userId", "==", user.uid),
      );
      const querySnapshot = await getDocs(q);
      if (querySnapshot.metadata.fromCache) {
        throw new Error("You're offline.");
      }
      const fetchedBooklists = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      return fetchedBooklists;
    } catch (error) {
      throw new Error(`Error fetching booklists: ${error.message}`);
    }
  }

  async function saveBooklist(booklistData) {
    if (!user?.uid) {
      console.error("User must be logged in to save a booklist.");

      return;
    }
    const now = new Date().toISOString();

    try {
      await withTimeout(
        setDoc(doc(db, "booklists", booklistData.id), {
          ...booklistData,
          userId: user.uid,
          syncedAt: now,
        }),
      );

      setBooklists((prev) =>
        prev.map((b) =>
          b.id === booklistData.id ? { ...b, syncedAt: now } : b,
        ),
      );
    } catch (error) {
      throw new Error(`Error saving booklist: ${error.message}`);
    }
  }

  const updateBooklist = async (booklistId, transform) => {
    const booklist = booklists.find((b) => b.id === booklistId);
    if (!booklist) return;

    const updated = {
      ...booklist,
      ...transform(booklist),
      updatedAt: new Date().toISOString(),
    };

    setBooklists((prev) =>
      prev.map((b) => (b.id === booklistId ? updated : b)),
    );

    await saveBooklist(updated);
  };

  async function createBooklist(name) {
    const now = new Date().toISOString();

    const newBooklist = {
      id: generateId(),
      name: name.trim(),
      books: [],
      createdAt: now,
      updatedAt: now,
      syncedAt: null,
    };

    setBooklists((prev) => [...prev, newBooklist]);

    try {
      await saveBooklist(newBooklist);
    } catch (error) {
      console.error("Error creating booklist:", error);
    }

    return newBooklist;
  }

  async function renameBooklist(booklistId, name) {
    await updateBooklist(booklistId, () => ({ name: name.trim() }));
  }

  async function deleteBooklist(id) {
    try {
      await withTimeout(deleteDoc(doc(db, "booklists", id)));

      setBooklists((prev) => prev.filter((booklist) => booklist.id !== id));
    } catch (error) {
      throw new Error(`Error deleting booklist: ${error.message}`);
    }
  }

  async function addBookToBooklist(booklistId, book, newBooklistName) {
    let targetBooklist = booklists.find((b) => b.id === booklistId);

    if (!targetBooklist) {
      targetBooklist = await createBooklist(newBooklistName || "My Books");
    }

    const updated = {
      ...targetBooklist,
      books: [
        ...(targetBooklist.books ?? []),
        { ...book, addedAt: new Date().toISOString() },
      ],
      updatedAt: new Date().toISOString(),
    };

    setBooklists((prev) =>
      prev.some((b) => b.id === updated.id)
        ? prev.map((b) => (b.id === updated.id ? updated : b))
        : [...prev, updated],
    );

    await saveBooklist(updated);

    return updated;
  }

  async function updateBook(booklistId, bookId, changes) {
    await updateBooklist(booklistId, (booklist) => ({
      books: booklist.books.map((book) =>
        book.id === bookId ? { ...book, ...changes } : book,
      ),
    }));
  }

  async function removeBook(booklistId, bookId) {
    await updateBooklist(booklistId, (booklist) => ({
      books: booklist.books.filter((book) => book.id !== bookId),
    }));
  }

  async function deleteAccountAndData(password) {
    try {
      await reauthenticate(password);
      const freshBooklists = await fetchBooklists();
      for (const b of freshBooklists) {
        await deleteBooklist(b.id);
      }
      for (const collectionName of ["notes", "reviews", "reading"]) {
        const q = query(
          collection(db, collectionName),
          where("userId", "==", user.uid),
        );
        const querySnapshot = await getDocs(q);
        for (const d of querySnapshot.docs) {
          await deleteDoc(d.ref);
        }
      }
      await deleteDoc(doc(db, "users", user.uid));
      await AsyncStorage.removeItem(BOOKLISTS_KEY);
      await AsyncStorage.removeItem(`LibraryFriend:${user.uid}:chats`);
      await AsyncStorage.removeItem(`LibraryFriend:${user.uid}:reading`);
      await deleteAccount();
    } catch (error) {
      throw new Error("Unable to delete account", { cause: error });
    }
  }

  return (
    <BooklistsContext.Provider
      value={{
        booklists,
        setBooklists,
        fetchBooklists,
        isLoaded,
        isSyncing,
        syncFromCloud,
        saveBooklist,
        createBooklist,
        renameBooklist,
        deleteBooklist,
        addBookToBooklist,
        updateBook,
        removeBook,
        deleteAccountAndData,
      }}
    >
      {children}
    </BooklistsContext.Provider>
  );
};
