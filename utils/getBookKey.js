export const getBookKey = (book) => {
  const isbn = (book?.isbn ?? "").replace(/[^\dXx]/g, "");
  if (isbn) return `isbn-${isbn}`;

  const slug = `${book?.title ?? ""}-${book?.authors ?? ""}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `title-${slug}`;
};
