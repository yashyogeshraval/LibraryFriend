import { useContext } from "react";
import { BooklistsContext } from "../contexts/BooklistsContext";

export function useBooklists() {
  const context = useContext(BooklistsContext);

  if (!context) {
    throw new Error("useBooklists must be used within a BooklistsProvider!");
  }

  return context;
}
