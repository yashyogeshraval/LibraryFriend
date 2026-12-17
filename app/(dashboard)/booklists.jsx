import {
  Modal,
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  Alert,
  RefreshControl,
} from "react-native";

import { useState } from "react";

import {
  spacing,
  radius,
  border,
  fontSize,
  fontWeight,
} from "../../constants/tokens";

import { useBooklists } from "../../hooks/useBooklists";
import { useTheme } from "../../hooks/useTheme";
import { useReading } from "../../hooks/useReading";

import { formatDateDisplay } from "../../utils/formatDateDisplay";
import { getSyncStatus } from "../../utils/getSyncStatus";

import ThemedText from "../../components/ThemedText";
import ThemedTextInput from "../../components/ThemedTextInput";
import ThemedView from "../../components/ThemedView";
import ThemedAccordion from "../../components/ThemedAccordion";
import ThemedButton from "../../components/ThemedButton";
import Spacer from "../../components/Spacer";
import BookCover from "../../components/BookCover";
import BookModal from "../../components/BookModal";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useRouter } from "expo-router";

const Booklists = () => {
  const { theme } = useTheme();

  const router = useRouter();

  const {
    booklists,
    isSyncing,
    syncFromCloud,
    createBooklist,
    renameBooklist,
    deleteBooklist,
    removeBook,
  } = useBooklists();

  const [searchText, setSearchText] = useState("");
  const [openBook, setOpenBook] = useState(null);

  const { getReading } = useReading();

  const [nameModalMode, setNameModalMode] = useState(null);
  const [editingBooklistId, setEditingBooklistId] = useState(null);
  const [booklistName, setBooklistName] = useState("");

  const syncStateColors = {
    local: theme.iconColor,
    pending: theme.pending,
    synced: theme.success,
  };

  const openNewBooklist = () => {
    setBooklistName("");
    setEditingBooklistId(null);
    setNameModalMode("new");
  };

  const openRenameBooklist = (booklist) => {
    setBooklistName(booklist.name);
    setEditingBooklistId(booklist.id);
    setNameModalMode("rename");
  };

  const closeNameModal = () => {
    setNameModalMode(null);
    setEditingBooklistId(null);
    setBooklistName("");
  };

  const handleSaveName = async () => {
    try {
      if (nameModalMode === "new") {
        await createBooklist(booklistName);
      } else {
        await renameBooklist(editingBooklistId, booklistName);
      }
      closeNameModal();
    } catch (error) {
      console.error("Error saving booklist name:", error);
      closeNameModal();
      Alert.alert(
        "Saved on this phone only",
        "It hasn't synced yet. Pull down on Booklists to try again.",
      );
    }
  };

  const handleDeleteBooklist = (booklist) => {
    Alert.alert(
      `Delete ${booklist.name}?`,
      "This removes the list and every book in it, on all your devices.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteBooklist(booklist.id);
            } catch (error) {
              Alert.alert(
                "Error",
                "Unable to delete booklist, try again later.",
                [{ text: "OK" }],
              );
            }
          },
        },
      ],
    );
  };

  const handleRemoveBook = (booklist, book) => {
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
              await removeBook(booklist.id, book.id);
            } catch (error) {
              Alert.alert("Error", "Unable to remove book, try again later.", [
                { text: "OK" },
              ]);
            }
          },
        },
      ],
    );
  };

  const askLibie = (booklistId) => {
    router.push({ pathname: "/chat", params: { booklistId } });
  };

  const searchBooklists = () => {
    const search = searchText.toLowerCase();

    return booklists.filter(
      (booklist) =>
        booklist.name.toLowerCase().includes(search) ||
        (booklist.books ?? []).some(
          (book) =>
            (book.title ?? "").toLowerCase().includes(search) ||
            (book.authors ?? "").toLowerCase().includes(search),
        ),
    );
  };

  const populateBooks = (booklist) => {
    if (!booklist.books?.length) {
      return (
        <ThemedText style={[styles.emptyText, { color: theme.iconColor }]}>
          No books yet. Add some from the Add Books tab.
        </ThemedText>
      );
    }

    return booklist.books.map((book) => (
      <Pressable
        key={book.id}
        accessibilityLabel={`Open ${book.title}`}
        onPress={() => setOpenBook({ book: book, booklistId: booklist.id })}
        style={({ pressed }) => [styles.bookRow, pressed && { opacity: 0.5 }]}
      >
        <BookCover book={book} width={36} height={54} />
        <View style={styles.bookText}>
          <ThemedText numberOfLines={1} style={styles.bookTitle}>
            {book.title}
          </ThemedText>
          <ThemedText
            numberOfLines={1}
            style={[styles.bookMeta, { color: theme.iconColor }]}
          >
            {book.authors || "Unknown author"}
          </ThemedText>
          {describeReading(book) ? (
            <ThemedText
              numberOfLines={1}
              style={[styles.bookMeta, { color: theme.primary }]}
            >
              {describeReading(book)}
            </ThemedText>
          ) : null}
        </View>
        <Pressable
          accessibilityLabel={`Remove ${book.title}`}
          onPress={() => handleRemoveBook(booklist, book)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={styles.removeButton}
        >
          <MaterialCommunityIcons
            name="close-circle-outline"
            size={22}
            color={theme.iconColor}
          />
        </Pressable>
      </Pressable>
    ));
  };

  const describeReading = (book) => {
    const reading = getReading(book);
    if (!reading) return null;

    if (reading.status === "want") return "Want to read";
    if (reading.status === "finished") return "✓ Finished";
    if (reading.pageCount) {
      const percent = Math.round(
        ((reading.currentPage || 0) / reading.pageCount) * 100,
      );
      return `Reading · p. ${reading.currentPage || 0} of ${reading.pageCount} (${percent}%)`;
    }
    return "Reading";
  };

  const populateBooklists = () => {
    return searchBooklists().map((booklist) => {
      const bookCount = booklist.books?.length ?? 0;

      return (
        <ThemedAccordion
          key={booklist.id}
          title={booklist.name}
          subtitle={`${bookCount} ${bookCount === 1 ? "book" : "books"}`}
          meta={`Updated ${formatDateDisplay(booklist.updatedAt)}`}
          textForOpen="Open"
          textForClose="Hide"
          style={styles.booklists}
        >
          <Spacer height={spacing.sm} />

          {populateBooks(booklist)}

          <View style={styles.booklistButtons}>
            <View style={[styles.iconButton, { margin: 0 }]}>
              <MaterialCommunityIcons
                name="cloud-sync"
                size={24}
                color={
                  syncStateColors[getSyncStatus(booklist)] ?? theme.iconColor
                }
              />
            </View>

            <View style={{ flex: 1 }} />

            <Pressable
              accessibilityLabel="Delete Booklist"
              onPress={() => handleDeleteBooklist(booklist)}
              style={[
                styles.iconButton,
                { backgroundColor: theme.inputBackground },
              ]}
            >
              <MaterialCommunityIcons
                name="delete-forever"
                size={28}
                color={theme.warning}
              />
            </Pressable>

            <Pressable
              accessibilityLabel="Rename Booklist"
              onPress={() => openRenameBooklist(booklist)}
              style={[
                styles.iconButton,
                { backgroundColor: theme.inputBackground },
              ]}
            >
              <MaterialCommunityIcons
                name="pencil"
                size={28}
                color={theme.primary}
              />
            </Pressable>

            <Pressable
              accessibilityLabel="Ask Libie about this Booklist"
              onPress={() => askLibie(booklist.id)}
              style={[
                styles.iconButton,
                { backgroundColor: theme.inputBackground },
              ]}
            >
              <MaterialCommunityIcons
                name="creation"
                size={28}
                color={theme.primary}
              />
            </Pressable>
          </View>
        </ThemedAccordion>
      );
    });
  };

  return (
    <>
      <ThemedView style={styles.container} safe={true}>
        <View style={styles.headingRow}>
          <ThemedText title={true} style={styles.heading}>
            Your Booklists
          </ThemedText>
          <Pressable
            accessibilityLabel="New Booklist"
            onPress={openNewBooklist}
            style={[styles.iconButton, { backgroundColor: theme.primaryMuted }]}
          >
            <MaterialCommunityIcons
              name="plus"
              size={28}
              color={theme.primary}
            />
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <ThemedTextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search lists, titles or authors"
            style={{ flex: 1, paddingLeft: spacing.xxxl }}
          />
          <View style={styles.searchIcon} pointerEvents="none">
            <MaterialCommunityIcons
              name="magnify"
              size={24}
              color={theme.primary}
            />
          </View>
        </View>

        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={isSyncing}
              onRefresh={syncFromCloud}
              tintColor={theme.primary}
            />
          }
        >
          {booklists.length === 0 && (
            <ThemedText style={[styles.emptyText, { color: theme.iconColor }]}>
              You don't have any booklists yet. Tap + to make one, or add a book
              from the Add Books tab.
            </ThemedText>
          )}

          {booklists.length > 0 && searchBooklists().length === 0 && (
            <ThemedText style={[styles.emptyText, { color: theme.iconColor }]}>
              No lists or books match "{searchText}".
            </ThemedText>
          )}

          {populateBooklists()}

          <Spacer height={spacing.xl} />
        </ScrollView>

        {nameModalMode && (
          <Modal
            visible={Boolean(nameModalMode)}
            transparent
            animationType="fade"
            onRequestClose={closeNameModal}
          >
            <Pressable style={styles.modalBackdrop} onPress={closeNameModal}>
              <Pressable
                style={[
                  styles.modalCard,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.inputBorder,
                  },
                ]}
                onPress={() => {}}
              >
                <ThemedText title={true} style={styles.modalHeading}>
                  {nameModalMode === "new" ? "New Booklist" : "Rename Booklist"}
                </ThemedText>

                <Spacer height={spacing.lg} />

                <ThemedTextInput
                  placeholder="e.g. Summer Reads"
                  value={booklistName}
                  onChangeText={setBooklistName}
                  autoFocus={true}
                />

                <Spacer height={spacing.xl} />

                <View style={styles.modalActions}>
                  <ThemedButton
                    onPress={closeNameModal}
                    variant="secondary"
                    style={styles.modalButton}
                  >
                    <ThemedText>Cancel</ThemedText>
                  </ThemedButton>

                  <ThemedButton
                    onPress={handleSaveName}
                    disabled={!booklistName.trim()}
                    style={styles.modalButton}
                  >
                    <ThemedText style={{ color: theme.buttonText }}>
                      Save
                    </ThemedText>
                  </ThemedButton>
                </View>
              </Pressable>
            </Pressable>
          </Modal>
        )}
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

export default Booklists;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    paddingBottom: 0,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: spacing.md,
  },
  heading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.xxl,
    textAlign: "left",
    padding: spacing.lg,
  },
  searchBox: {
    flexDirection: "row",
    margin: spacing.md,
    marginLeft: spacing.md,
    marginRight: spacing.md,
  },
  searchIcon: {
    position: "absolute",
    left: spacing.lg,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },
  iconButton: {
    borderRadius: radius.pill,
    padding: spacing.sm,
    margin: spacing.xs,
  },
  booklists: {
    margin: spacing.sm,
    marginLeft: spacing.md,
    marginRight: spacing.md,
  },
  booklistButtons: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.md,
  },
  bookRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  bookText: {
    flex: 1,
  },
  removeButton: {
    padding: spacing.xs,
  },
  bookTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  bookMeta: {
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  emptyText: {
    fontSize: fontSize.sm,
    textAlign: "center",
    padding: spacing.lg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  modalCard: {
    width: "100%",
    borderWidth: border.width,
    borderRadius: radius.md,
    padding: spacing.xl,
  },
  modalHeading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.lg,
  },
  modalActions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  modalButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
