import { useState, useEffect } from "react";
import { ScrollView, StyleSheet, View, Pressable, Alert } from "react-native";

import { spacing, radius, fontSize, fontWeight } from "../../constants/tokens";

import ThemedView from "../../components/ThemedView";
import ThemedText from "../../components/ThemedText";
import ThemedTextInput from "../../components/ThemedTextInput";
import ThemedButton from "../../components/ThemedButton";
import ThemedCard from "../../components/ThemedCard";
import ThemedAccordion from "../../components/ThemedAccordion";
import ThemedOptionPicker from "../../components/ThemedOptionPicker";
import ThemedLoadingModal from "../../components/ThemedLoadingModal";
import Spacer from "../../components/Spacer";
import BookCover from "../../components/BookCover";
import BarcodeScanner from "../../components/BarcodeScanner";
import BookModal from "../../components/BookModal";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useTheme } from "../../hooks/useTheme";
import { useBooklists } from "../../hooks/useBooklists";

import { searchBooks, isISBN } from "../../utils/searchBooks";
import { createFreshBook } from "../../utils/createFreshBook";
import { getBookKey } from "../../utils/getBookKey";

const NEW_BOOKLIST = "new";

const AddBooks = () => {
  const { theme } = useTheme();

  const { booklists, addBookToBooklist, createBooklist, removeBook } =
    useBooklists();

  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [openBook, setOpenBook] = useState(null);

  const [selectedBooklistId, setSelectedBooklistId] = useState(
    booklists[0]?.id ?? NEW_BOOKLIST,
  );
  const [newBooklistName, setNewBooklistName] = useState("");

  const [manualBook, setManualBook] = useState(createFreshBook());
  const [showManualForm, setShowManualForm] = useState(false);

  useEffect(() => {
    if (
      selectedBooklistId === NEW_BOOKLIST &&
      booklists.length &&
      !newBooklistName
    ) {
      setSelectedBooklistId(booklists[0].id);
    }
  }, [booklists.length]);

  const booklistOptions = [
    ...booklists.map((b) => ({ label: b.name, value: b.id })),
    { label: "+ New Booklist", value: NEW_BOOKLIST },
  ];

  const handleSearch = async (text = searchText) => {
    if (!text.trim()) return;
    try {
      setIsSearching(true);
      const found = await searchBooks(text);
      setResults(found);
      setHasSearched(true);

      if (!found.length) {
        setManualBook(
          createFreshBook(
            isISBN(text) ? { isbn: text.trim() } : { title: text.trim() },
          ),
        );
        setShowManualForm(true);
      }
    } catch (error) {
      console.error("Error searching books:", error);
      Alert.alert("Search failed", "Check your connection and try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleScanned = (isbn) => {
    setShowScanner(false);
    setSearchText(isbn);
    handleSearch(isbn);
  };

  const handleCreateBooklist = async () => {
    if (!newBooklistName.trim()) return;
    try {
      setIsSaving(true);
      const newBooklist = await createBooklist(newBooklistName);
      setSelectedBooklistId(newBooklist.id);
      setNewBooklistName("");
    } catch (error) {
      console.error("Error creating booklist:", error);
      Alert.alert("Couldn't create booklist", "Try again in a moment.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddBook = async (book) => {
    if (selectedBooklistId === NEW_BOOKLIST && !newBooklistName.trim()) {
      Alert.alert(
        "Pick a booklist",
        "Choose a booklist under Add to, or name and create a new one first.",
      );
      return;
    }

    try {
      setIsSaving(true);
      const savedBooklist = await addBookToBooklist(
        selectedBooklistId,
        book,
        newBooklistName,
      );
      setSelectedBooklistId(savedBooklist.id);
      setNewBooklistName("");
      Alert.alert(
        "Book added",
        `${book.title || "Your book"} was added to ${savedBooklist.name}.`,
      );
    } catch (error) {
      console.error("Error adding book:", error);
      Alert.alert(
        "Saved on this phone only",
        "The book was added but hasn't synced yet. Pull down on Booklists to try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const findInBooklist = (book, booklist) =>
    booklist?.books?.find((b) => getBookKey(b) === getBookKey(book));

  const findInSelectedBooklist = (book) =>
    findInBooklist(
      book,
      booklists.find((b) => b.id === selectedBooklistId),
    );

  const openBookModal = (book) => {
    const selected = booklists.find((b) => b.id === selectedBooklistId);
    const lists = [selected, ...booklists.filter((b) => b !== selected)];

    for (const booklist of lists) {
      const match = findInBooklist(book, booklist);
      if (match) {
        setOpenBook({ book: match, booklistId: booklist.id });
        return;
      }
    }

    setOpenBook({ book: book, booklistId: null });
  };

  const handleRemoveBook = (book) => {
    const booklist = booklists.find((b) => b.id === selectedBooklistId);
    const match = findInBooklist(book, booklist);
    if (!match) return;

    Alert.alert(
      `Remove ${book.title}?`,
      `This takes it out of ${booklist.name}.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeBook(booklist.id, match.id);
            } catch (error) {
              Alert.alert("Error", "Unable to remove book, try again later.");
            }
          },
        },
      ],
    );
  };

  const handleAddManualBook = async () => {
    if (!manualBook.title.trim()) {
      Alert.alert("Missing title", "Every book needs at least a title.");
      return;
    }
    const wasAdded = await handleAddBook(manualBook);
    if (!wasAdded) return;
    setManualBook(createFreshBook());
    setShowManualForm(false);
  };

  const updateManualField = (fieldKey, value) => {
    setManualBook((prev) => ({ ...prev, [fieldKey]: value }));
  };

  const populateResults = () => {
    return results.map((book) => {
      const isAdded = Boolean(findInSelectedBooklist(book));

      return (
        <ThemedCard key={book.id} style={styles.resultCard}>
          <View style={styles.resultRow}>
            <Pressable
              accessibilityLabel={`Open ${book.title}`}
              onPress={() => openBookModal(book)}
              style={({ pressed }) => [
                styles.resultRow,
                styles.resultText,
                pressed && { opacity: 0.5 },
              ]}
            >
              <BookCover book={book} />
              <View style={styles.resultText}>
                <ThemedText numberOfLines={2} style={styles.resultTitle}>
                  {book.title}
                </ThemedText>
                <ThemedText
                  numberOfLines={1}
                  style={[styles.resultMeta, { color: theme.iconColor }]}
                >
                  {book.authors || "Unknown author"}
                </ThemedText>
                {book.publishedDate ? (
                  <ThemedText
                    style={[styles.resultMeta, { color: theme.iconColor }]}
                  >
                    {book.publishedDate.slice(0, 4)}
                  </ThemedText>
                ) : null}
              </View>
            </Pressable>
            <Pressable
              accessibilityLabel={
                isAdded ? `Remove ${book.title}` : `Add ${book.title}`
              }
              onPress={() =>
                isAdded ? handleRemoveBook(book) : handleAddBook(book)
              }
              style={[
                styles.iconButton,
                { backgroundColor: theme.inputBackground },
              ]}
            >
              <MaterialCommunityIcons
                name={isAdded ? "close" : "plus"}
                size={28}
                color={isAdded ? theme.warning : theme.primary}
              />
            </Pressable>
          </View>
        </ThemedCard>
      );
    });
  };

  return (
    <>
      <ThemedView style={styles.container} safe={true}>
        <ThemedText title={true} style={styles.heading}>
          Add Books
        </ThemedText>

        <View style={styles.searchBox}>
          <View style={{ flex: 1 }}>
            <ThemedTextInput
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={() => handleSearch()}
              returnKeyType="search"
              placeholder="Title, author or ISBN"
              style={{ paddingLeft: spacing.xxxl }}
            />
            <View style={styles.searchIcon} pointerEvents="none">
              <MaterialCommunityIcons
                name="magnify"
                size={24}
                color={theme.primary}
              />
            </View>
          </View>
          <Pressable
            accessibilityLabel="Scan Barcode"
            onPress={() => setShowScanner(true)}
            style={[
              styles.iconButton,
              { backgroundColor: theme.inputBackground },
            ]}
          >
            <MaterialCommunityIcons
              name="barcode-scan"
              size={28}
              color={theme.primary}
            />
          </Pressable>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.fieldLabel}>Add to</ThemedText>
          <Spacer height={spacing.xs} />
          <ThemedOptionPicker
            options={booklistOptions}
            selectedValue={selectedBooklistId}
            onValueChange={setSelectedBooklistId}
          />
          {selectedBooklistId === NEW_BOOKLIST && (
            <>
              <Spacer height={spacing.md} />
              <ThemedText style={styles.fieldLabel}>
                New booklist name
              </ThemedText>
              <Spacer height={spacing.xs} />
              <View style={styles.newBooklistRow}>
                <ThemedTextInput
                  value={newBooklistName}
                  onChangeText={setNewBooklistName}
                  onSubmitEditing={handleCreateBooklist}
                  returnKeyType="done"
                  placeholder="e.g. Summer Reads"
                  style={{ flex: 1 }}
                />
                <ThemedButton
                  onPress={handleCreateBooklist}
                  disabled={!newBooklistName.trim()}
                >
                  <ThemedText style={{ color: theme.buttonText }}>
                    Create
                  </ThemedText>
                </ThemedButton>
              </View>
            </>
          )}
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {hasSearched && !results.length && (
            <ThemedText style={[styles.emptyText, { color: theme.iconColor }]}>
              No matches on Google Books or Open Library. Add it yourself below.
            </ThemedText>
          )}

          {populateResults()}

          <ThemedAccordion
            key={showManualForm ? "manual-open" : "manual-closed"}
            title="Add Manually"
            subtitle="Can't find it? Type the details in."
            iconForOpen="pencil-plus"
            textForOpen="Open"
            textForClose="Hide"
            defaultOpen={showManualForm}
            style={styles.section}
          >
            <ThemedText style={styles.formLabel}>Title</ThemedText>
            <Spacer height={spacing.xs} />
            <ThemedTextInput
              value={manualBook.title}
              onChangeText={(val) => updateManualField("title", val)}
              placeholder="e.g. The Hobbit"
            />

            <ThemedText style={styles.formLabel}>Author(s)</ThemedText>
            <Spacer height={spacing.xs} />
            <ThemedTextInput
              value={manualBook.authors}
              onChangeText={(val) => updateManualField("authors", val)}
              placeholder="e.g. J.R.R. Tolkien"
            />

            <ThemedText style={styles.formLabel}>ISBN</ThemedText>
            <Spacer height={spacing.xs} />
            <ThemedTextInput
              value={manualBook.isbn}
              onChangeText={(val) => updateManualField("isbn", val)}
              placeholder="e.g. 9780261102217"
              keyboardType="numeric"
            />

            <ThemedText style={styles.formLabel}>Publisher</ThemedText>
            <Spacer height={spacing.xs} />
            <ThemedTextInput
              value={manualBook.publisher}
              onChangeText={(val) => updateManualField("publisher", val)}
              placeholder="e.g. HarperCollins"
            />

            <View style={styles.formRow}>
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.formLabel}>Published</ThemedText>
                <Spacer height={spacing.xs} />
                <ThemedTextInput
                  value={manualBook.publishedDate}
                  onChangeText={(val) =>
                    updateManualField("publishedDate", val)
                  }
                  placeholder="e.g. 1937"
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.formLabel}>Pages</ThemedText>
                <Spacer height={spacing.xs} />
                <ThemedTextInput
                  value={manualBook.pageCount}
                  onChangeText={(val) => updateManualField("pageCount", val)}
                  placeholder="e.g. 310"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <ThemedText style={styles.formLabel}>Description</ThemedText>
            <Spacer height={spacing.xs} />
            <ThemedTextInput
              value={manualBook.description}
              onChangeText={(val) => updateManualField("description", val)}
              placeholder="What's it about?"
              multiline={true}
              style={styles.descriptionInput}
            />

            <Spacer height={spacing.md} />
            <ThemedButton onPress={handleAddManualBook}>
              <ThemedText style={{ color: theme.buttonText }}>
                Add Book
              </ThemedText>
            </ThemedButton>
          </ThemedAccordion>

          <Spacer height={spacing.xl} />
        </ScrollView>

        <BarcodeScanner
          isVisible={showScanner}
          onClose={() => setShowScanner(false)}
          onScanned={handleScanned}
        />
        <ThemedLoadingModal isVisible={isSearching || isSaving} />
      </ThemedView>

      <BookModal
        isVisible={Boolean(openBook)}
        book={openBook?.book}
        booklistId={openBook?.booklistId}
        onClose={() => setOpenBook(null)}
      />
    </>
  );
};

export default AddBooks;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    paddingBottom: 0,
  },
  heading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.xxl,
    textAlign: "left",
    padding: spacing.lg,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    margin: spacing.md,
  },
  searchIcon: {
    position: "absolute",
    left: spacing.lg,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  section: {
    margin: spacing.sm,
    marginLeft: spacing.md,
    marginRight: spacing.md,
  },
  formLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    opacity: 0.8,
    paddingTop: spacing.lg,
  },
  newBooklistRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  formRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  descriptionInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    opacity: 0.8,
  },
  iconButton: {
    borderRadius: radius.pill,
    padding: spacing.sm,
  },
  resultCard: {
    margin: spacing.sm,
    marginLeft: spacing.md,
    marginRight: spacing.md,
    padding: spacing.md,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  resultText: {
    flex: 1,
  },
  resultTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  resultMeta: {
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  emptyText: {
    fontSize: fontSize.sm,
    textAlign: "center",
    padding: spacing.lg,
  },
});
