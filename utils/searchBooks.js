import { createFreshBook } from "./createFreshBook";

const GOOGLE_BOOKS_KEY = process.env.EXPO_PUBLIC_GOOGLE_BOOKS_KEY;

const GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes";
const OPEN_LIBRARY_URL = "https://openlibrary.org/search.json";

export const isISBN = (text) => {
  const digits = text.replace(/[-\s]/g, "");
  return /^(97[89])?\d{9}[\dXx]$/.test(digits);
};

const fromGoogleBook = (item) => {
  const info = item.volumeInfo ?? {};
  const sale = item.saleInfo ?? {};

  const identifiers = info.industryIdentifiers ?? [];
  const isbn =
    identifiers.find((i) => i.type === "ISBN_13")?.identifier ??
    identifiers.find((i) => i.type === "ISBN_10")?.identifier ??
    "";

  const price =
    sale.saleability === "FOR_SALE"
      ? (sale.retailPrice ?? sale.listPrice ?? null)
      : null;

  return createFreshBook({
    title: info.title ?? "",
    authors: (info.authors ?? []).join(", "),
    description: info.description ?? "",
    isbn: isbn,
    publisher: info.publisher ?? "",
    publishedDate: info.publishedDate ?? "",
    pageCount: info.pageCount ? String(info.pageCount) : "",
    coverUrl:
      info.imageLinks?.thumbnail?.replace("http://", "https://") ?? null,
    price: price
      ? { amount: price.amount, currency: price.currencyCode }
      : null,
    buyLink: price ? (sale.buyLink ?? null) : null,
    averageRating: info.averageRating ?? null,
    ratingsCount: info.ratingsCount ?? null,
    source: "google",
    sourceId: item.id,
  });
};

const fromOpenLibraryBook = (item) => {
  return createFreshBook({
    title: item.title ?? "",
    authors: (item.author_name ?? []).join(", "),
    isbn: item.isbn?.[0] ?? "",
    publisher: item.publisher?.[0] ?? "",
    publishedDate: item.first_publish_year
      ? String(item.first_publish_year)
      : "",
    pageCount: item.number_of_pages_median
      ? String(item.number_of_pages_median)
      : "",
    coverUrl: item.cover_i
      ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
      : null,
    source: "openlibrary",
    sourceId: item.key,
  });
};

export const searchGoogleBooks = async (searchText) => {
  const q = isISBN(searchText)
    ? `isbn:${searchText.replace(/[-\s]/g, "")}`
    : searchText;

  const keyParam = GOOGLE_BOOKS_KEY ? `&key=${GOOGLE_BOOKS_KEY}` : "";

  const response = await fetch(
    `${GOOGLE_BOOKS_URL}?q=${encodeURIComponent(q)}&maxResults=20${keyParam}`,
  );

  if (!response.ok) {
    throw new Error(`Google Books returned ${response.status}`);
  }

  const data = await response.json();

  return (data.items ?? []).map(fromGoogleBook);
};

export const searchOpenLibrary = async (searchText) => {
  const param = isISBN(searchText)
    ? `isbn=${searchText.replace(/[-\s]/g, "")}`
    : `q=${encodeURIComponent(searchText)}`;

  const response = await fetch(
    `${OPEN_LIBRARY_URL}?${param}&limit=20&fields=key,title,author_name,isbn,publisher,first_publish_year,number_of_pages_median,cover_i`,
  );

  if (!response.ok) {
    throw new Error(`Open Library returned ${response.status}`);
  }

  const data = await response.json();

  return (data.docs ?? []).map(fromOpenLibraryBook);
};

export const searchBooks = async (searchText) => {
  if (!searchText?.trim()) return [];

  try {
    const googleResults = await searchGoogleBooks(searchText.trim());
    if (googleResults.length) return googleResults;
  } catch (error) {
    console.error("Error searching Google Books:", error);
  }

  try {
    return await searchOpenLibrary(searchText.trim());
  } catch (error) {
    throw new Error(`Error searching books: ${error.message}`);
  }
};
