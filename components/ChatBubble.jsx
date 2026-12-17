import { Image, StyleSheet, View } from "react-native";
import { spacing, radius, fontSize } from "../constants/tokens";
import { useTheme } from "../hooks/useTheme";
import ThemedText from "./ThemedText";
import MarkdownText from "./MarkdownText";

const ChatBubble = ({ message }) => {
  const { theme } = useTheme();

  const isUser = message.role === "user";

  return (
    <View style={[styles.row, isUser && styles.userRow]}>
      {!isUser && (
        <Image source={require("../assets/icon.png")} style={styles.avatar} />
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: theme.primary }]
            : [
                styles.libieBubble,
                {
                  backgroundColor: theme.uiBackground,
                  borderColor: message.isError
                    ? theme.warning
                    : theme.inputBorder,
                },
              ],
        ]}
      >
        {isUser ? (
          <ThemedText
            selectable={true}
            style={[styles.text, { color: theme.buttonText }]}
          >
            {message.text}
          </ThemedText>
        ) : (
          <MarkdownText
            text={message.text}
            selectable={true}
            style={styles.text}
          />
        )}
      </View>
    </View>
  );
};

export default ChatBubble;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  userRow: {
    justifyContent: "flex-end",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
  },
  bubble: {
    maxWidth: "80%",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
  },
  userBubble: {
    borderBottomRightRadius: radius.sm / 2,
  },
  libieBubble: {
    borderWidth: 1,
    borderBottomLeftRadius: radius.sm / 2,
  },
  text: {
    fontSize: fontSize.md,
    lineHeight: 22,
  },
});
