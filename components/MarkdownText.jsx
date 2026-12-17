import { StyleSheet, View } from "react-native";
import { spacing, fontSize, fontWeight } from "../constants/tokens";
import ThemedText from "./ThemedText";

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\s][^*]*\*|_[^_\s][^_]*_(?![A-Za-z0-9])|`[^`]+`)/g;

const renderInline = (text, keyPrefix) =>
  text
    .split(INLINE_PATTERN)
    .filter(Boolean)
    .map((part, index) => {
      const key = `${keyPrefix}-${index}`;

      if (/^(\*\*|__).+\1$/.test(part)) {
        return (
          <ThemedText key={key} style={styles.bold}>
            {part.slice(2, -2)}
          </ThemedText>
        );
      }
      if (/^(\*|_).+\1$/.test(part)) {
        return (
          <ThemedText key={key} style={styles.italic}>
            {part.slice(1, -1)}
          </ThemedText>
        );
      }
      if (/^`.+`$/.test(part)) {
        return (
          <ThemedText key={key} style={styles.code}>
            {part.slice(1, -1)}
          </ThemedText>
        );
      }
      return part;
    });

const MarkdownText = ({ text = "", style, selectable }) => {
  const lines = text.replace(/\r/g, "").split("\n");

  return (
    <View>
      {lines.map((line, index) => {
        const key = `line-${index}`;
        const trimmed = line.trim();

        if (!trimmed) {
          return <View key={key} style={styles.gap} />;
        }

        const heading = trimmed.match(/^#{1,6}\s+(.*)/);
        if (heading) {
          return (
            <ThemedText
              key={key}
              selectable={selectable}
              style={[style, styles.heading]}
            >
              {renderInline(heading[1], key)}
            </ThemedText>
          );
        }

        const bullet = trimmed.match(/^[-*•]\s+(.*)/);
        const numbered = trimmed.match(/^(\d+)[.)]\s+(.*)/);
        if (bullet || numbered) {
          return (
            <View key={key} style={styles.listRow}>
              <ThemedText style={[style, styles.listMarker]}>
                {bullet ? "•" : `${numbered[1]}.`}
              </ThemedText>
              <ThemedText selectable={selectable} style={[style, { flex: 1 }]}>
                {renderInline(bullet ? bullet[1] : numbered[2], key)}
              </ThemedText>
            </View>
          );
        }

        return (
          <ThemedText key={key} selectable={selectable} style={style}>
            {renderInline(trimmed, key)}
          </ThemedText>
        );
      })}
    </View>
  );
};

export default MarkdownText;

const styles = StyleSheet.create({
  bold: {
    fontWeight: fontWeight.bold,
  },
  italic: {
    fontStyle: "italic",
  },
  code: {
    fontFamily: "monospace",
  },
  heading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.lg,
    marginBottom: spacing.xs,
  },
  gap: {
    height: spacing.sm,
  },
  listRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginVertical: 2,
  },
  listMarker: {
    minWidth: 14,
  },
});
