import { createContext, useState, useEffect } from "react";
import { useUser } from "../hooks/useUser";
import { useBooklists } from "../hooks/useBooklists";
import { useReading } from "../hooks/useReading";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { getGenerativeModel } from "firebase/ai";
import { ai, GEMINI_MODEL } from "../lib/firebase";

import { generateId } from "../utils/generateId";
import { getBookKey } from "../utils/getBookKey";
import { fetchReviews } from "../utils/reviews";
import { fetchMyNotes } from "../utils/notes";
import { buildLibieInstructions } from "../utils/buildLibieInstructions";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  const { user } = useUser();
  const { booklists } = useBooklists();
  const { readingByKey } = useReading();

  const CHATS_KEY = `LibraryFriend:${user?.uid}:chats`;

  const loadChatsFromStorage = async () => {
    if (!user?.uid) return;
    try {
      setIsLoaded(false);
      setChats([]);
      setActiveChatId(null);
      const storedChats =
        JSON.parse(await AsyncStorage.getItem(CHATS_KEY)) ?? [];
      setChats(storedChats);
      setActiveChatId(
        storedChats.filter((c) => !c.isClosed).at(-1)?.id ?? null,
      );
    } catch (error) {
      console.error("Error loading chats from storage:", error);
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    loadChatsFromStorage();
  }, [user?.uid]);

  useEffect(() => {
    if (user?.uid && isLoaded) {
      AsyncStorage.setItem(CHATS_KEY, JSON.stringify(chats)).catch((error) =>
        console.error("Error saving chats to storage:", error),
      );
    }
  }, [chats, isLoaded]);

  const updateChat = (chatId, transform) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId
          ? { ...chat, ...transform(chat), updatedAt: new Date().toISOString() }
          : chat,
      ),
    );
  };

  const startChat = (attachments = [], title) => {
    const now = new Date().toISOString();
    const newChat = {
      id: generateId(),
      title: title || `Chat ${chats.length + 1}`,
      attachments: attachments,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };

    setChats((prev) => [...prev, newChat]);
    setActiveChatId(newChat.id);

    return newChat;
  };

  const closeChat = (chatId) => {
    const openChats = chats.filter((chat) => !chat.isClosed);
    const closeIndex = openChats.findIndex((chat) => chat.id === chatId);
    const closing = chats.find((chat) => chat.id === chatId);

    if (!closing?.messages.length) {
      setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    } else {
      updateChat(chatId, () => ({ isClosed: true }));
    }

    if (activeChatId === chatId) {
      const remaining = openChats.filter((chat) => chat.id !== chatId);
      const nextIndex = Math.max(0, closeIndex - 1);
      setActiveChatId(remaining[nextIndex]?.id ?? null);
    }
  };

  const reopenChat = (chatId) => {
    updateChat(chatId, () => ({ isClosed: false }));
    setActiveChatId(chatId);
  };

  const deleteChat = (chatId) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    if (activeChatId === chatId) setActiveChatId(null);
  };

  const attachToChat = (chatId, attachment) => {
    updateChat(chatId, (chat) => ({
      attachments: chat.attachments.some(
        (a) => a.type === attachment.type && a.id === attachment.id,
      )
        ? chat.attachments
        : [...chat.attachments, attachment],
    }));
  };

  const detachFromChat = (chatId, attachment) => {
    updateChat(chatId, (chat) => ({
      attachments: chat.attachments.filter(
        (a) => !(a.type === attachment.type && a.id === attachment.id),
      ),
    }));
  };

  const resolveAttachments = async (attachments) => {
    const resolved = [];

    for (const attachment of attachments) {
      const booklist = booklists.find((b) => b.id === attachment.booklistId);
      if (!booklist) continue;

      if (attachment.type === "booklist") {
        resolved.push({ type: "booklist", booklist: booklist });
        continue;
      }

      const book = booklist.books?.find((b) => b.id === attachment.id);
      if (!book) continue;

      let reviews = [];
      try {
        reviews = await fetchReviews(getBookKey(book));
      } catch (error) {
        console.error("Error fetching reviews for Libie:", error);
      }

      resolved.push({ type: "book", book: book, booklist: booklist, reviews });
    }

    return resolved;
  };

  async function askLibie(chatId, text) {
    const chat = chats.find((c) => c.id === chatId);
    if (!chat || !text.trim()) return;

    const userMessage = {
      id: generateId(),
      role: "user",
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    updateChat(chatId, (c) => ({ messages: [...c.messages, userMessage] }));

    try {
      setIsThinking(true);

      const attachments = await resolveAttachments(chat.attachments);

      let notes = [];
      try {
        notes = await fetchMyNotes(user.uid);
      } catch (error) {
        console.error("Error fetching notes for Libie:", error);
      }

      const libie = getGenerativeModel(ai, {
        model: GEMINI_MODEL,
        systemInstruction: buildLibieInstructions(
          booklists,
          attachments,
          notes,
          Object.values(readingByKey),
        ),
      });

      const history = chat.messages
        .filter((m, index) => !m.isError && !chat.messages[index + 1]?.isError)
        .map((m) => ({ role: m.role, parts: [{ text: m.text }] }));

      const conversation = libie.startChat({ history: history });
      const result = await conversation.sendMessage(userMessage.text);

      const reply = {
        id: generateId(),
        role: "model",
        text: result.response.text(),
        createdAt: new Date().toISOString(),
      };

      updateChat(chatId, (c) => ({ messages: [...c.messages, reply] }));
    } catch (error) {
      console.error("Error asking Libie:", error);

      const errorMessage = {
        id: generateId(),
        role: "model",
        text: "Sorry, I couldn't find my glasses just now. Check your connection and try again.",
        isError: true,
        createdAt: new Date().toISOString(),
      };

      updateChat(chatId, (c) => ({ messages: [...c.messages, errorMessage] }));
    } finally {
      setIsThinking(false);
    }
  }

  return (
    <ChatContext.Provider
      value={{
        chats,
        activeChatId,
        setActiveChatId,
        isLoaded,
        isThinking,
        startChat,
        closeChat,
        reopenChat,
        deleteChat,
        attachToChat,
        detachFromChat,
        askLibie,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
