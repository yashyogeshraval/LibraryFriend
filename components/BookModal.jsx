import { useState, useEffect, useRef } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  Alert,
  Linking,
  Modal,
} from "react-native";

import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import * as ImagePicker from "expo-image-picker";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { spacing, radius, fontSize, fontWeight } from "../constants/tokens";

import { useTheme } from "../hooks/useTheme";
import { useUser } from "../hooks/useUser";
import { useBooklists } from "../hooks/useBooklists";
import { useReading } from "../hooks/useReading";

import ThemedText from "./ThemedText";
import ThemedTextInput from "./ThemedTextInput";
import ThemedButton from "./ThemedButton";
import ThemedCard from "./ThemedCard";
import ThemedAccordion from "./ThemedAccordion";
import ThemedLoadingModal from "./ThemedLoadingModal";
import Spacer from "./Spacer";
import BookCover from "./BookCover";

import { searchGoogleBooks } from "../utils/searchBooks";
import { compressCover } from "../utils/compressCover";
import { getBookKey } from "../utils/getBookKey";
import { formatDateDisplay } from "../utils/formatDateDisplay";
import { fetchReviews, saveReview, deleteReview } from "../utils/reviews";
import { fetchNote, saveNote } from "../utils/notes";
import { READING_STATUSES } from "../utils/reading";

const FILLABLE_FIELDS = [
  "description",
  "publisher",
  "publishedDate",
  "pageCount",
  "coverUrl",
];

const BookModal = ({ isVisible, book: bookFromProps, booklistId, onClose }) => {
  const router = useRouter();

  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const { user } = useUser();

  const { booklists, updateBook, removeBook } = useBooklists();

  const { getReading, setReadingStatus, setCurrentPage } = useReading();

  const booklist = booklistId
    ? booklists.find((b) => b.id === booklistId)
    : null;
  const book = booklist
    ? booklist.books?.find((b) => b.id === bookFromProps?.id)
    : bookFromProps;

  const bookKey = getBookKey(book);

  const [pageText, setPageText] = useState("");
  const [notes, setNotes] = useState("");
  const [savedNotes, setSavedNotes] = useState("");
  const [draft, setDraft] = useState(book ?? {});
  const [isSaving, setIsSaving] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [myRating, setMyRating] = useState(0);
  const [myReviewText, setMyReviewText] = useState("");

  const hasTriedFilling = useRef(false);

  const myReview = reviews.find((r) => r.userId === user?.uid);
  const otherReviews = reviews.filter((r) => r.userId !== user?.uid);

  const loadNotes = async () => {
    try {
      const fetched = await fetchNote(bookKey, user.uid);
      const text = fetched ?? book.notes ?? "";
      setNotes(text);
      setSavedNotes(text);
    } catch (error) {
      console.error("Error loading notes:", error);
    }
  };

  const loadReviews = async () => {
    try {
      const fetched = await fetchReviews(bookKey);
      setReviews(fetched);

      const mine = fetched.find((r) => r.userId === user?.uid);
      if (mine) {
        setMyRating(mine.rating);
        setMyReviewText(mine.text);
      }
    } catch (error) {
      console.error("Error loading reviews:", error);
    }
  };

  const fillMissingDetails = async () => {
    if (hasTriedFilling.current || !booklist || !book) return;
    if (book.source === "manual") return;
    if (book.description) return;

    hasTriedFilling.current = true;

    try {
      const found = await searchGoogleBooks(
        book.isbn || `${book.title} ${book.authors}`,
      );
      const match = found[0];
      if (!match) return;

      const changes = {};
      for (const key of FILLABLE_FIELDS) {
        if (!book[key] && match[key]) changes[key] = match[key];
      }
      if (!book.price && match.price) {
        changes.price = match.price;
        changes.buyLink = match.buyLink;
      }

      if (Object.keys(changes).length) {
        await updateBook(booklistId, book.id, changes);
      }
    } catch (error) {
      console.error("Error filling in book details:", error);
    }
  };

  useEffect(() => {
    if (!book || !isVisible) return;
    hasTriedFilling.current = false;
    setDraft(book);
    setNotes("");
    setSavedNotes("");
    setReviews([]);
    setMyRating(0);
    setMyReviewText("");
    setPageText(String(getReading(book)?.currentPage || ""));
    loadNotes();
    loadReviews();
    fillMissingDetails();
  }, [book?.id, isVisible]);

  const handleSaveNotes = async () => {
    try {
      setIsSaving(true);
      await saveNote(bookKey, user, book, notes);
      setSavedNotes(notes);
    } catch (error) {
      console.error("Error saving notes:", error);
      Alert.alert("Couldn't save", "Your notes weren't saved, try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveDetails = async () => {
    if (!draft.title?.trim()) {
      Alert.alert("Missing title", "Every book needs at least a title.");
      return;
    }
    try {
      setIsSaving(true);
      await updateBook(booklistId, book.id, {
        title: draft.title,
        authors: draft.authors,
        isbn: draft.isbn,
        publisher: draft.publisher,
        publishedDate: draft.publishedDate,
        pageCount: draft.pageCount,
        description: draft.description,
      });
    } catch (error) {
      console.error("Error saving book details:", error);
      Alert.alert("Couldn't save", "The details are saved on this phone only.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePickCover = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Media library Permission Denied",
        "Please enable media library permissions to add a cover.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [2, 3],
      quality: 1,
    });
    if (result.canceled) return;

    try {
      setIsSaving(true);
      const coverBase64 = await compressCover(result.assets[0].uri);
      await updateBook(booklistId, book.id, { coverBase64: coverBase64 });
    } catch (error) {
      console.error("Error saving cover:", error);
      Alert.alert("Error", "Failed to save the cover.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveReview = async () => {
    if (!myRating) {
      Alert.alert("Add a rating", "Tap the stars to rate the book first.");
      return;
    }
    try {
      setIsSaving(true);
      await saveReview(bookKey, user, myRating, myReviewText);
      await loadReviews();
    } catch (error) {
      console.error("Error saving review:", error);
      Alert.alert("Couldn't post", "Your review wasn't posted, try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteReview = () => {
    Alert.alert("Delete your review?", "Other readers will no longer see it.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteReview(bookKey, user.uid);
            setMyRating(0);
            setMyReviewText("");
            await loadReviews();
          } catch (error) {
            Alert.alert("Error", "Unable to delete review, try again later.");
          }
        },
      },
    ]);
  };

  const handleRemoveBook = () => {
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
              onClose();
              await removeBook(booklistId, book.id);
            } catch (error) {
              Alert.alert("Error", "Unable to remove book, try again later.");
            }
          },
        },
      ],
    );
  };

  const askLibie = () => {
    onClose();
    router.push({
      pathname: "/chat",
      params: { booklistId: booklistId, bookId: book.id },
    });
  };

  const updateDraftField = (fieldKey, value) => {
    setDraft((prev) => ({ ...prev, [fieldKey]: value }));
  };

  const renderStars = (rating, onPress, size = 20) => (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          disabled={!onPress}
          onPress={() => onPress?.(star)}
          accessibilityLabel={`${star} star${star > 1 ? "s" : ""}`}
        >
          <MaterialCommunityIcons
            name={star <= rating ? "star" : "star-outline"}
            size={size}
            color={theme.pending}
          />
        </Pressable>
      ))}
    </View>
  );

  const handleStatusPress = async (status) => {
    const reading = getReading(book);
    const nextStatus = reading?.status === status ? null : status;
    try {
      await setReadingStatus(book, nextStatus);
      if (nextStatus === "finished") {
        setPageText(String(book.pageCount || reading?.currentPage || ""));
      }
      if (!nextStatus) setPageText("");
    } catch (error) {
      console.error("Error saving reading status:", error);
      Alert.alert(
        "Couldn't save",
        "Your reading status wasn't saved, try again.",
      );
    }
  };

  const handleSavePage = async () => {
    try {
      await setCurrentPage(book, pageText);
    } catch (error) {
      console.error("Error saving page:", error);
      Alert.alert("Couldn't save", "Your page wasn't saved, try again.");
    }
  };

  const renderReading = () => {
    const reading = getReading(book);
    const pageCount = reading?.pageCount || Number(book.pageCount) || 0;
    const percent = pageCount
      ? Math.min(
          100,
          Math.round(((reading?.currentPage || 0) / pageCount) * 100),
        )
      : 0;

    return (
      <ThemedCard style={styles.section}>
        <View style={styles.sectionHeadingRow}>
          <MaterialCommunityIcons
            name="book-clock-outline"
            size={22}
            color={theme.text}
          />
          <Spacer width={spacing.sm} />
          <ThemedText style={styles.sectionHeading}>My Reading</ThemedText>
        </View>
        <Spacer height={spacing.sm} />

        <View style={styles.statusRow}>
          {READING_STATUSES.map((option) => {
            const isActive = reading?.status === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityLabel={option.label}
                accessibilityState={{ selected: isActive }}
                onPress={() => handleStatusPress(option.value)}
                style={[
                  styles.statusButton,
                  {
                    borderColor: isActive ? theme.primary : theme.inputBorder,
                    backgroundColor: isActive
                      ? theme.primaryMuted
                      : "transparent",
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={option.icon}
                  size={20}
                  color={isActive ? theme.primary : theme.iconColor}
                />
                <ThemedText
                  numberOfLines={1}
                  style={[
                    styles.statusText,
                    { color: isActive ? theme.primary : theme.iconColor },
                  ]}
                >
                  {option.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        {reading?.status === "reading" ? (
          <>
            <Spacer height={spacing.md} />
            <View style={styles.pageRow}>
              <ThemedText style={styles.fieldLabel}>On page</ThemedText>
              <ThemedTextInput
                value={pageText}
                onChangeText={setPageText}
                placeholder="0"
                keyboardType="numeric"
                style={styles.pageInput}
              />
              <ThemedText style={styles.fieldLabel}>
                {pageCount ? `of ${pageCount}` : ""}
              </ThemedText>
              <ThemedButton
                onPress={handleSavePage}
                disabled={pageText === String(reading.currentPage || "")}
                style={[
                  { flex: 1 },
                  pageText === String(reading.currentPage || "") &&
                    styles.disabledButton,
                ]}
              >
                <ThemedText style={{ color: theme.buttonText }}>
                  Save
                </ThemedText>
              </ThemedButton>
            </View>
          </>
        ) : null}

        {reading?.status === "reading" && pageCount ? (
          <>
            <Spacer height={spacing.md} />
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: theme.inputBackground },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  { width: `${percent}%`, backgroundColor: theme.primary },
                ]}
              />
            </View>
            <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
              {percent}% read
            </ThemedText>
          </>
        ) : null}

        {reading?.status === "finished" && reading.finishedAt ? (
          <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
            Finished {formatDateDisplay(reading.finishedAt)}
          </ThemedText>
        ) : null}
      </ThemedCard>
    );
  };

  if (!book) return null;

  const averageReview = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: theme.background, paddingBottom: insets.bottom },
        ]}
      >
        <View style={styles.topBar}>
          <Pressable
            accessibilityLabel="Close"
            onPress={onClose}
            style={[
              styles.iconButton,
              { backgroundColor: theme.inputBackground },
            ]}
          >
            <MaterialCommunityIcons
              name="close"
              size={24}
              color={theme.primary}
            />
          </Pressable>
          <ThemedText
            numberOfLines={1}
            style={[styles.topBarText, { color: theme.iconColor }]}
          >
            {booklist ? booklist.name : "Not in a booklist"}
          </ThemedText>
          {booklist ? (
            <Pressable
              accessibilityLabel="Ask Libie about this Book"
              onPress={askLibie}
              style={[
                styles.libieButton,
                { backgroundColor: theme.primaryMuted },
              ]}
            >
              <MaterialCommunityIcons
                name="creation"
                size={20}
                color={theme.primary}
              />
              <ThemedText style={[styles.libieText, { color: theme.primary }]}>
                Ask Libie
              </ThemedText>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <BookCover book={book} width={110} height={165} />
            <View style={styles.headerText}>
              <ThemedText title={true} style={styles.title}>
                {book.title}
              </ThemedText>
              <ThemedText style={styles.authors}>
                {book.authors || "Unknown author"}
              </ThemedText>
              <Spacer height={spacing.sm} />
              {book.publisher || book.publishedDate ? (
                <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                  {[book.publisher, book.publishedDate?.slice(0, 4)]
                    .filter(Boolean)
                    .join(" · ")}
                </ThemedText>
              ) : null}
              {book.pageCount ? (
                <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                  {book.pageCount} pages
                </ThemedText>
              ) : null}
              {book.isbn ? (
                <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                  ISBN {book.isbn}
                </ThemedText>
              ) : null}
              {book.averageRating ? (
                <View style={styles.ratingRow}>
                  {renderStars(Math.round(book.averageRating), null, 14)}
                  <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                    {book.averageRating} on Google Books
                  </ThemedText>
                </View>
              ) : null}
            </View>
          </View>

          {book.price && book.buyLink ? (
            <ThemedCard style={[styles.section, styles.priceCard]}>
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.priceText}>
                  {book.price.currency} {Number(book.price.amount).toFixed(2)}
                </ThemedText>
                <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                  on Google Play Books
                </ThemedText>
              </View>
              <ThemedButton onPress={() => Linking.openURL(book.buyLink)}>
                <ThemedText style={{ color: theme.buttonText }}>Buy</ThemedText>
              </ThemedButton>
            </ThemedCard>
          ) : null}

          <ThemedCard style={styles.section}>
            <ThemedText style={styles.sectionHeading}>About</ThemedText>
            <Spacer height={spacing.sm} />
            <ThemedText style={styles.bodyText}>
              {book.description ||
                (booklist
                  ? "No description yet. You can add one under Edit Details."
                  : "No description yet.")}
            </ThemedText>
          </ThemedCard>

          {renderReading()}

          <ThemedCard style={styles.section}>
            <View style={styles.sectionHeadingRow}>
              <MaterialCommunityIcons
                name="notebook-edit-outline"
                size={22}
                color={theme.text}
              />
              <Spacer width={spacing.sm} />
              <ThemedText style={styles.sectionHeading}>My Notes</ThemedText>
            </View>
            <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
              Only you (and Libie) can see these.
            </ThemedText>
            <Spacer height={spacing.sm} />
            <ThemedTextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Favourite quotes, thoughts, where you got to..."
              multiline={true}
              style={styles.multilineInput}
            />
            <Spacer height={spacing.md} />
            <ThemedButton
              onPress={handleSaveNotes}
              disabled={notes === savedNotes}
              style={notes === savedNotes && styles.disabledButton}
            >
              <ThemedText style={{ color: theme.buttonText }}>
                Save Notes
              </ThemedText>
            </ThemedButton>
          </ThemedCard>

          <ThemedCard style={styles.section}>
            <View style={styles.sectionHeadingRow}>
              <MaterialCommunityIcons
                name="star-box-multiple-outline"
                size={22}
                color={theme.text}
              />
              <Spacer width={spacing.sm} />
              <ThemedText style={styles.sectionHeading}>Reviews</ThemedText>
            </View>
            {reviews.length ? (
              <View style={styles.ratingRow}>
                {renderStars(Math.round(averageReview), null, 14)}
                <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                  {averageReview.toFixed(1)} from {reviews.length} LibraryFriend{" "}
                  {reviews.length === 1 ? "reader" : "readers"}
                </ThemedText>
              </View>
            ) : (
              <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                No reviews yet. Be the first!
              </ThemedText>
            )}

            <Spacer height={spacing.md} />

            <ThemedText style={styles.fieldLabel}>
              {myReview ? "Your review" : "Write a review"}
            </ThemedText>
            <Spacer height={spacing.xs} />
            {renderStars(myRating, setMyRating, 28)}
            <Spacer height={spacing.sm} />
            <ThemedTextInput
              value={myReviewText}
              onChangeText={setMyReviewText}
              placeholder="What did you think? Other readers will see this."
              multiline={true}
              style={styles.multilineInput}
            />
            <Spacer height={spacing.md} />
            <View style={styles.buttonRow}>
              {myReview ? (
                <ThemedButton
                  onPress={handleDeleteReview}
                  variant="secondary"
                  style={{ flex: 1 }}
                >
                  <ThemedText style={{ color: theme.warning }}>
                    Delete
                  </ThemedText>
                </ThemedButton>
              ) : null}
              <ThemedButton onPress={handleSaveReview} style={{ flex: 1 }}>
                <ThemedText style={{ color: theme.buttonText }}>
                  {myReview ? "Update Review" : "Post Review"}
                </ThemedText>
              </ThemedButton>
            </View>

            {otherReviews.map((review) => (
              <View
                key={review.id}
                style={[styles.review, { borderTopColor: theme.inputBorder }]}
              >
                <View style={styles.ratingRow}>
                  <ThemedText style={styles.reviewName}>
                    {review.displayName}
                  </ThemedText>
                  {renderStars(review.rating, null, 14)}
                </View>
                <ThemedText style={[styles.meta, { color: theme.iconColor }]}>
                  {formatDateDisplay(review.updatedAt)}
                </ThemedText>
                {review.text ? (
                  <>
                    <Spacer height={spacing.xs} />
                    <ThemedText style={styles.bodyText}>
                      {review.text}
                    </ThemedText>
                  </>
                ) : null}
              </View>
            ))}
          </ThemedCard>

          {booklist ? (
            <>
              <ThemedAccordion
                title="Edit Details"
                subtitle="Fix anything that's missing or wrong"
                iconForOpen="pencil"
                textForOpen="Open"
                textForClose="Hide"
                style={styles.section}
              >
                <Spacer height={spacing.md} />
                <View style={styles.coverRow}>
                  <BookCover book={book} width={60} height={90} />
                  <ThemedButton
                    onPress={handlePickCover}
                    variant="secondary"
                    style={{ flex: 1 }}
                  >
                    <ThemedText>
                      {book.coverBase64 || book.coverUrl
                        ? "Change Cover"
                        : "Add a Cover Photo"}
                    </ThemedText>
                  </ThemedButton>
                </View>

                <ThemedText style={styles.formLabel}>Title</ThemedText>
                <Spacer height={spacing.xs} />
                <ThemedTextInput
                  value={draft.title}
                  onChangeText={(val) => updateDraftField("title", val)}
                  placeholder="e.g. The Hobbit"
                />

                <ThemedText style={styles.formLabel}>Author(s)</ThemedText>
                <Spacer height={spacing.xs} />
                <ThemedTextInput
                  value={draft.authors}
                  onChangeText={(val) => updateDraftField("authors", val)}
                  placeholder="e.g. J.R.R. Tolkien"
                />

                <ThemedText style={styles.formLabel}>ISBN</ThemedText>
                <Spacer height={spacing.xs} />
                <ThemedTextInput
                  value={draft.isbn}
                  onChangeText={(val) => updateDraftField("isbn", val)}
                  placeholder="e.g. 9780261102217"
                  keyboardType="numeric"
                />

                <ThemedText style={styles.formLabel}>Publisher</ThemedText>
                <Spacer height={spacing.xs} />
                <ThemedTextInput
                  value={draft.publisher}
                  onChangeText={(val) => updateDraftField("publisher", val)}
                  placeholder="e.g. HarperCollins"
                />

                <View style={styles.formRow}>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.formLabel}>Published</ThemedText>
                    <Spacer height={spacing.xs} />
                    <ThemedTextInput
                      value={draft.publishedDate}
                      onChangeText={(val) =>
                        updateDraftField("publishedDate", val)
                      }
                      placeholder="e.g. 1937"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.formLabel}>Pages</ThemedText>
                    <Spacer height={spacing.xs} />
                    <ThemedTextInput
                      value={draft.pageCount}
                      onChangeText={(val) => updateDraftField("pageCount", val)}
                      placeholder="e.g. 310"
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <ThemedText style={styles.formLabel}>Description</ThemedText>
                <Spacer height={spacing.xs} />
                <ThemedTextInput
                  value={draft.description}
                  onChangeText={(val) => updateDraftField("description", val)}
                  placeholder="What's it about?"
                  multiline={true}
                  style={styles.multilineInput}
                />

                <Spacer height={spacing.lg} />
                <ThemedButton onPress={handleSaveDetails}>
                  <ThemedText style={{ color: theme.buttonText }}>
                    Save Details
                  </ThemedText>
                </ThemedButton>
              </ThemedAccordion>

              <ThemedButton
                onPress={handleRemoveBook}
                variant="destructive"
                style={styles.section}
              >
                <ThemedText style={{ color: theme.buttonText }}>
                  Remove from {booklist.name}
                </ThemedText>
              </ThemedButton>
            </>
          ) : null}

          <Spacer height={spacing.xl} />
        </ScrollView>

        <ThemedLoadingModal isVisible={isSaving} />
      </View>
    </Modal>
  );
};

export default BookModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    paddingBottom: 0,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    margin: spacing.md,
  },
  topBarText: {
    flex: 1,
    fontSize: fontSize.sm,
  },
  iconButton: {
    borderRadius: radius.pill,
    padding: spacing.sm,
  },
  libieButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  libieText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
  header: {
    flexDirection: "row",
    gap: spacing.lg,
    margin: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  authors: {
    fontSize: fontSize.md,
    marginTop: spacing.xs,
  },
  meta: {
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  starRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  section: {
    margin: spacing.sm,
    marginLeft: spacing.md,
    marginRight: spacing.md,
  },
  priceCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  priceText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  sectionHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionHeading: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
  bodyText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    opacity: 0.8,
  },
  formLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    opacity: 0.8,
    paddingTop: spacing.lg,
  },
  formRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  coverRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  statusRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  statusButton: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
  },
  statusText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  pageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  pageInput: {
    width: 70,
    textAlign: "center",
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radius.pill,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  review: {
    borderTopWidth: 1,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  reviewName: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold,
  },
});
