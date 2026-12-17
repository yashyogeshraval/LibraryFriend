import { getBookKey } from "./getBookKey";

const describeBook = (book) =>
  `${book.title}${book.authors ? ` by ${book.authors}` : ""}`;

const describeReading = (reading) => {
  if (!reading) return null;
  if (reading.status === "want") return "wants to read it";
  if (reading.status === "finished") {
    return `finished it${reading.finishedAt ? ` on ${reading.finishedAt.slice(0, 10)}` : ""}`;
  }
  return reading.pageCount
    ? `is currently reading it, on page ${reading.currentPage || 0} of ${reading.pageCount}`
    : "is currently reading it";
};

const describeBookInDetail = (
  book,
  booklistName,
  reviews,
  notesByKey,
  readingByKey,
) => {
  const notes = notesByKey[getBookKey(book)] ?? book.notes;
  const reading = describeReading(readingByKey[getBookKey(book)]);

  const lines = [
    `Book: ${describeBook(book)} (in the list "${booklistName}")`,
    book.publishedDate && `Published: ${book.publishedDate}`,
    book.pageCount && `Pages: ${book.pageCount}`,
    reading && `The reader ${reading}`,
    book.description && `Description: ${book.description.slice(0, 1200)}`,
    notes && `The reader's private notes: ${notes}`,
  ];

  if (reviews?.length) {
    lines.push("Reviews from LibraryFriend readers:");
    for (const review of reviews.slice(0, 5)) {
      lines.push(
        `- ${review.displayName}, ${review.rating}/5: ${review.text || "(no text)"}`,
      );
    }
  }

  return lines.filter(Boolean).join("\n");
};

export const buildLibieInstructions = (
  booklists,
  attachments,
  notes = [],
  reading = [],
) => {
  const notesByKey = Object.fromEntries(notes.map((n) => [n.bookKey, n.text]));
  const readingByKey = Object.fromEntries(reading.map((r) => [r.bookKey, r]));

  const allReading = reading
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((r) => `- ${describeBook(r)}: ${describeReading(r)}`)
    .join("\n");

  const allNotes = notes
    .map((n) => `- ${describeBook(n)}: ${n.text.slice(0, 400)}`)
    .join("\n");

  const allLists = booklists
    .map(
      (booklist) =>
        `- ${booklist.name}: ${
          (booklist.books ?? []).map(describeBook).join("; ") || "(empty)"
        }`,
    )
    .join("\n");

  const attachedText = attachments
    .map((item) =>
      item.type === "booklist"
        ? `Booklist "${item.booklist.name}":\n${item.booklist.books
            .map((book) =>
              describeBookInDetail(
                book,
                item.booklist.name,
                [],
                notesByKey,
                readingByKey,
              ),
            )
            .join("\n\n")}`
        : describeBookInDetail(
            item.book,
            item.booklist.name,
            item.reviews,
            notesByKey,
            readingByKey,
          ),
    )
    .join("\n\n---\n\n");

  return `You are Libie, the friendly, slightly nerdy librarian who lives inside the LibraryFriend app. You wear round glasses and keep a pencil in your bun.
 
You help the reader with their books: recommendations, what to read next, summaries without big spoilers (warn before any), comparisons, reading orders and discussion questions.
 
Keep replies warm and short, under about 150 words unless the reader asks for more. Use what the reader has read, is reading and wants to read, their own notes and the reviews below when they are relevant, and say so when you do. If you are not sure about a fact about a book, say so instead of guessing. You can't change the reader's lists yourself; if they want a book added, tell them to use the Add Books tab.
 
The reader's booklists:
${allLists || "(none yet)"}
 
What the reader has read, is reading and wants to read (most recent first). Don't recommend books they've finished unless asked, and avoid spoilers past the page they're on:
${allReading || "(nothing tracked yet)"}
 
The reader's private notes on books (some may not be in any list, meaning they've read or looked at them):
${allNotes || "(no notes yet)"}
 
${attachedText ? `The reader attached these to this chat, so focus on them:\n\n${attachedText}` : ""}`;
};
