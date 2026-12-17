import { generateId } from "./generateId";

export const createFreshBook = (options = {}) => {
  return {
    id: generateId(),
    title: "",
    authors: "",
    isbn: "",
    publisher: "",
    publishedDate: "",
    pageCount: "",
    description: "",
    source: "manual",
    sourceId: null,
    coverUrl: null,
    coverBase64: null,
    price: null,
    buyLink: null,
    ...options,
  };
};
