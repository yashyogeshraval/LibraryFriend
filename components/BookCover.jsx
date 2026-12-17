import { Image, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { radius } from "../constants/tokens";
import { useTheme } from "../hooks/useTheme";

const BookCover = ({ book, width = 48, height = 72, style }) => {
  const { theme } = useTheme();

  const coverUri = book?.coverBase64
    ? `data:image/jpeg;base64,${book.coverBase64}`
    : book?.coverUrl;

  if (coverUri) {
    return (
      <Image
        source={{ uri: coverUri }}
        style={[styles.cover, { width, height }, style]}
        resizeMode="cover"
      />
    );
  }

  return (
    <View
      style={[
        styles.cover,
        styles.placeholder,
        { width, height, backgroundColor: theme.primaryMuted },
        style,
      ]}
    >
      <MaterialCommunityIcons
        name="book-open-page-variant"
        size={width / 2}
        color={theme.primary}
      />
    </View>
  );
};

export default BookCover;

const styles = StyleSheet.create({
  cover: {
    borderRadius: radius.sm,
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
  },
});
