import { createContext, useState, useEffect } from "react";
import { useUser } from "../hooks/useUser";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { getBookKey } from "../utils/getBookKey";
import { fetchMyReading, saveReading, deleteReading } from "../utils/reading";

export const ReadingContext = createContext();

export const ReadingProvider = ({ children }) => {
  const [readingByKey, setReadingByKey] = useState({});
  const [isLoaded, setIsLoaded] = useState(false);

  const { user } = useUser();

  const READING_KEY = `LibraryFriend:${user?.uid}:reading`;

  const loadReading = async () => {
    if (!user?.uid) return;
    try {
      setIsLoaded(false);
      setReadingByKey({});

      const stored = JSON.parse(await AsyncStorage.getItem(READING_KEY)) ?? {};
      setReadingByKey(stored);

      const fetched = await fetchMyReading(user.uid);
      const fromCloud = Object.fromEntries(fetched.map((r) => [r.bookKey, r]));
      setReadingByKey(fromCloud);
    } catch (error) {
      console.error("Error loading reading:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    loadReading();
  }, [user?.uid]);

  useEffect(() => {
    if (user?.uid && isLoaded) {
      AsyncStorage.setItem(READING_KEY, JSON.stringify(readingByKey)).catch(
        (error) => console.error("Error saving reading to storage:", error),
      );
    }
  }, [readingByKey, isLoaded]);

  const getReading = (book) => readingByKey[getBookKey(book)] ?? null;

  async function setReadingStatus(book, status) {
    const bookKey = getBookKey(book);
    const existing = readingByKey[bookKey];
    const now = new Date().toISOString();

    if (!status) {
      setReadingByKey((prev) => {
        const { [bookKey]: removed, ...rest } = prev;
        return rest;
      });
      await deleteReading(bookKey, user.uid);
      return;
    }

    const pageCount = Number(book.pageCount) || existing?.pageCount || null;

    const record = {
      bookKey: bookKey,
      userId: user.uid,
      title: book.title,
      authors: book.authors ?? "",
      pageCount: pageCount,
      status: status,
      currentPage:
        status === "finished"
          ? (pageCount ?? existing?.currentPage ?? 0)
          : (existing?.currentPage ?? 0),
      startedAt: existing?.startedAt ?? (status === "want" ? null : now),
      finishedAt: status === "finished" ? (existing?.finishedAt ?? now) : null,
      updatedAt: now,
    };

    setReadingByKey((prev) => ({ ...prev, [bookKey]: record }));
    await saveReading(record);
  }

  async function setCurrentPage(book, page) {
    const bookKey = getBookKey(book);
    const existing = readingByKey[bookKey];
    if (!existing) return;

    const pageCount = existing.pageCount || Number(book.pageCount) || null;
    const currentPage = Math.max(0, Number(page) || 0);
    const isDone = pageCount && currentPage >= pageCount;
    const now = new Date().toISOString();

    const record = {
      ...existing,
      pageCount: pageCount,
      currentPage: pageCount ? Math.min(currentPage, pageCount) : currentPage,
      status: isDone ? "finished" : "reading",
      startedAt: existing.startedAt ?? now,
      finishedAt: isDone ? (existing.finishedAt ?? now) : null,
      updatedAt: now,
    };

    setReadingByKey((prev) => ({ ...prev, [bookKey]: record }));
    await saveReading(record);
  }

  return (
    <ReadingContext.Provider
      value={{
        readingByKey,
        isLoaded,
        getReading,
        setReadingStatus,
        setCurrentPage,
      }}
    >
      {children}
    </ReadingContext.Provider>
  );
};
