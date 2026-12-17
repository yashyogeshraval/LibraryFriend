import { useContext } from "react";
import { ReadingContext } from "../contexts/ReadingContext";

export function useReading() {
  const context = useContext(ReadingContext);

  if (!context) {
    throw new Error("useReading must be used within a ReadingProvider!");
  }

  return context;
}
