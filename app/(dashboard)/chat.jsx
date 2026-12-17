import { useState, useEffect, useRef } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  Image,
  KeyboardAvoidingView,
  ActivityIndicator,
  Platform,
  Modal,
  Alert,
} from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import {
  spacing,
  radius,
  border,
  fontSize,
  fontWeight,
} from "../../constants/tokens";

import { useTheme } from "../../hooks/useTheme";
import { useBooklists } from "../../hooks/useBooklists";
import { useChat } from "../../hooks/useChat";

import ThemedText from "../../components/ThemedText";
import ThemedTextInput from "../../components/ThemedTextInput";
import ThemedDynamicTabs from "../../components/ThemedDynamicTabs";
import ThemedOptionPicker from "../../components/ThemedOptionPicker";
import Spacer from "../../components/Spacer";
import ChatBubble from "../../components/ChatBubble";

import { formatDateDisplay } from "../../utils/formatDateDisplay";

const SUGGESTIONS = [
  "What should I read next?",
  "Recommend something like my favourite book",
  "Which of my books is the quickest read?",
];

const Chat = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const router = useRouter();

  const { booklistId, bookId } = useLocalSearchParams();

  const { booklists } = useBooklists();

  const {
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
  } = useChat();

  const [messageText, setMessageText] = useState("");
  const [showPastChats, setShowPastChats] = useState(false);

  const scrollRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId);

  const openChats = chats.filter((c) => !c.isClosed);
  const pastChats = chats
    .filter((c) => c.isClosed)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const makeAttachment = (listId, id) => {
    const booklist = booklists.find((b) => b.id === listId);
    if (!booklist) return null;

    if (!id) {
      return {
        type: "booklist",
        id: booklist.id,
        booklistId: booklist.id,
        label: booklist.name,
      };
    }

    const book = booklist.books?.find((b) => b.id === id);
    if (!book) return null;

    return {
      type: "book",
      id: book.id,
      booklistId: booklist.id,
      label: book.title,
    };
  };

  useEffect(() => {
    if (!isLoaded || !booklistId) return;

    const attachment = makeAttachment(booklistId, bookId);
    if (attachment) {
      startChat([attachment], attachment.label);
    }

    router.setParams({ booklistId: undefined, bookId: undefined });
  }, [isLoaded, booklistId, bookId]);

  useEffect(() => {
    if (isLoaded && !booklistId && openChats.length === 0) {
      startChat();
    }
  }, [isLoaded, booklistId, openChats.length]);

  const attachOptions = booklists.flatMap((booklist) => [
    { label: `📚 ${booklist.name}`, value: `${booklist.id}|` },
    ...(booklist.books ?? []).map((book) => ({
      label: `📖 ${book.title}`,
      value: `${booklist.id}|${book.id}`,
    })),
  ]);

  const handleAttach = (value) => {
    if (!value || !activeChat) return;
    const [listId, id] = value.split("|");
    const attachment = makeAttachment(listId, id || null);
    if (attachment) attachToChat(activeChat.id, attachment);
  };

  const handleSend = async (text = messageText) => {
    if (!text.trim() || !activeChat || isThinking) return;
    setMessageText("");
    await askLibie(activeChat.id, text);
  };

  const handleReopenChat = (chatId) => {
    reopenChat(chatId);
    setShowPastChats(false);
  };

  const handleDeleteChat = (chat) => {
    Alert.alert(`Delete ${chat.title}?`, "This chat will be gone for good.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteChat(chat.id),
      },
    ]);
  };

  const populatePastChats = () => {
    if (pastChats.length === 0) {
      return (
        <ThemedText style={[styles.emptyText, { color: theme.iconColor }]}>
          No past chats yet. Chats you close with the x end up here.
        </ThemedText>
      );
    }

    return pastChats.map((chat) => (
      <View
        key={chat.id}
        style={[styles.pastChatRow, { borderBottomColor: theme.inputBorder }]}
      >
        <Pressable
          accessibilityLabel={`Open ${chat.title}`}
          onPress={() => handleReopenChat(chat.id)}
          style={({ pressed }) => [
            styles.pastChatText,
            pressed && { opacity: 0.5 },
          ]}
        >
          <ThemedText numberOfLines={1} style={styles.pastChatTitle}>
            {chat.title}
          </ThemedText>
          <ThemedText
            numberOfLines={1}
            style={[styles.pastChatMeta, { color: theme.iconColor }]}
          >
            {formatDateDisplay(chat.updatedAt)} · {chat.messages.length}{" "}
            {chat.messages.length === 1 ? "message" : "messages"}
          </ThemedText>
        </Pressable>
        <Pressable
          accessibilityLabel={`Delete ${chat.title}`}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          onPress={() => handleDeleteChat(chat)}
        >
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={22}
            color={theme.warning}
          />
        </Pressable>
      </View>
    ));
  };

  const renderEmptyChat = () => (
    <View style={styles.emptyChat}>
      <Image
        source={require("../../assets/icon.png")}
        style={styles.emptyLogo}
      />
      <Spacer height={spacing.md} />
      <ThemedText title={true} style={styles.emptyHeading}>
        Hi, I'm Libie!
      </ThemedText>
      <Spacer height={spacing.xs} />
      <ThemedText style={[styles.emptyText, { color: theme.iconColor }]}>
        I know your booklists, your notes and what other readers thought. Ask me
        anything, or attach a list or book above to talk about it.
      </ThemedText>
      <Spacer height={spacing.lg} />
      {SUGGESTIONS.map((suggestion) => (
        <Pressable
          key={suggestion}
          onPress={() => handleSend(suggestion)}
          style={[styles.suggestion, { backgroundColor: theme.primaryMuted }]}
        >
          <ThemedText style={{ color: theme.primary }}>{suggestion}</ThemedText>
        </Pressable>
      ))}
    </View>
  );

  return (
    <>
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.background,
            paddingTop: insets.top,
          },
        ]}
      >
        <View style={styles.headingRow}>
          <ThemedText title={true} style={styles.heading}>
            Chat with Libie
          </ThemedText>
          <Pressable
            accessibilityLabel="Past Chats"
            onPress={() => setShowPastChats(true)}
            style={[styles.iconButton, { backgroundColor: theme.primaryMuted }]}
          >
            <MaterialCommunityIcons
              name="history"
              size={24}
              color={theme.primary}
            />
          </Pressable>
        </View>

        <ThemedDynamicTabs
          items={openChats}
          activeId={activeChatId}
          onSelectTab={setActiveChatId}
          onAddTab={() => startChat()}
          onCloseTab={closeChat}
          allowCloseLast={true}
        />

        {activeChat && (
          <View style={styles.attachBar}>
            {activeChat.attachments.map((attachment) => (
              <View
                key={`${attachment.type}-${attachment.id}`}
                style={[styles.chip, { backgroundColor: theme.primaryMuted }]}
              >
                <MaterialCommunityIcons
                  name={
                    attachment.type === "book"
                      ? "book-open-variant"
                      : "bookshelf"
                  }
                  size={16}
                  color={theme.primary}
                />
                <ThemedText
                  numberOfLines={1}
                  style={[styles.chipText, { color: theme.primary }]}
                >
                  {attachment.label}
                </ThemedText>
                <Pressable
                  accessibilityLabel={`Remove ${attachment.label}`}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  onPress={() => detachFromChat(activeChat.id, attachment)}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={14}
                    color={theme.primary}
                  />
                </Pressable>
              </View>
            ))}
            {attachOptions.length > 0 && (
              <ThemedOptionPicker
                options={attachOptions}
                placeholder="+ Attach a list or book"
                selectedValue=""
                onValueChange={handleAttach}
                style={styles.attachPicker}
              />
            )}
          </View>
        )}

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={styles.messages}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === "ios" ? "interactive" : "on-drag"
            }
            onContentSizeChange={() =>
              scrollRef.current?.scrollToEnd({ animated: true })
            }
          >
            {activeChat?.messages.length
              ? activeChat.messages.map((message) => (
                  <ChatBubble key={message.id} message={message} />
                ))
              : renderEmptyChat()}

            {isThinking && (
              <View style={styles.thinkingRow}>
                <ActivityIndicator size="small" color={theme.primary} />
                <ThemedText
                  style={[styles.thinkingText, { color: theme.iconColor }]}
                >
                  Libie is flipping through the pages...
                </ThemedText>
              </View>
            )}
          </ScrollView>

          <View
            style={[styles.inputRow, { borderTopColor: theme.inputBorder }]}
          >
            <ThemedTextInput
              value={messageText}
              onChangeText={setMessageText}
              placeholder="Ask Libie..."
              multiline={true}
              style={styles.input}
            />
            <Pressable
              accessibilityLabel="Send"
              onPress={() => handleSend()}
              disabled={!messageText.trim() || isThinking}
              style={[
                styles.sendButton,
                {
                  backgroundColor: theme.primary,
                  opacity: !messageText.trim() || isThinking ? 0.5 : 1,
                },
              ]}
            >
              <MaterialCommunityIcons
                name="send"
                size={22}
                color={theme.buttonText}
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>

      <Modal
        visible={showPastChats}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPastChats(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowPastChats(false)}
        >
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
              Past Chats
            </ThemedText>
            <Spacer height={spacing.md} />
            <ScrollView style={styles.pastChatList}>
              {populatePastChats()}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

export default Chat;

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
    paddingRight: spacing.lg,
  },
  heading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.xxl,
    textAlign: "left",
    padding: spacing.lg,
    paddingTop: 0,
  },
  iconButton: {
    borderRadius: radius.pill,
    padding: spacing.sm,
    marginBottom: spacing.lg,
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
    maxHeight: "75%",
    borderWidth: border.width,
    borderRadius: radius.md,
    padding: spacing.xl,
  },
  modalHeading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.lg,
  },
  pastChatList: {
    flexGrow: 0,
  },
  pastChatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: border.width,
  },
  pastChatText: {
    flex: 1,
  },
  pastChatTitle: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  pastChatMeta: {
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  attachBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    maxWidth: "70%",
  },
  chipText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    flexShrink: 1,
  },
  attachPicker: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  messages: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexGrow: 1,
  },
  emptyChat: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
  },
  emptyLogo: {
    width: 96,
    height: 96,
  },
  emptyHeading: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  emptyText: {
    fontSize: fontSize.sm,
    textAlign: "center",
    lineHeight: 20,
  },
  suggestion: {
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginVertical: spacing.xs,
  },
  thinkingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  thinkingText: {
    fontSize: fontSize.sm,
    fontStyle: "italic",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: border.width,
  },
  input: {
    flex: 1,
    maxHeight: 120,
    paddingVertical: spacing.md,
  },
  sendButton: {
    borderRadius: radius.pill,
    padding: spacing.md,
  },
});
