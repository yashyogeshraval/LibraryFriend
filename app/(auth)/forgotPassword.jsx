import { StyleSheet } from "react-native";
import React, { useState } from "react";
import { Link } from "expo-router";

import { spacing, radius, fontSize, border } from "../../constants/tokens";

import ThemedView from "../../components/ThemedView";
import ThemedText from "../../components/ThemedText";
import Spacer from "../../components/Spacer";
import ThemedButton from "../../components/ThemedButton";
import ThemedTextInput from "../../components/ThemedTextInput";

import { useUser } from "../../hooks/useUser";
import { useTheme } from "../../hooks/useTheme";

const forgotPassword = () => {
  const { theme } = useTheme();

  const [email, setEmail] = useState("");

  const [error, setError] = useState(null);

  const [sent, setSent] = useState(false);

  const { ResetPassword } = useUser();

  const handleSubmit = async () => {
    setError(null);
    try {
      await ResetPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText title={true} style={styles.title}>
        Reset Password
      </ThemedText>

      <ThemedTextInput
        placeholder="example@company.com"
        style={styles.field}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setEmail}
        value={email}
      />

      <Spacer height={spacing.xxl} />

      <ThemedButton onPress={handleSubmit} style={styles.field}>
        <ThemedText style={{ color: theme.buttonText }}>
          Receive Password Reset Email
        </ThemedText>
      </ThemedButton>

      {error && (
        <>
          <Spacer height={spacing.lg} />
          <ThemedText
            style={[
              styles.error,
              {
                color: theme.warning,
                borderColor: theme.warning,
                backgroundColor: theme.uiBackground,
              },
            ]}
          >
            {error}
          </ThemedText>
        </>
      )}

      <Spacer height={spacing.xxl} />

      <Link href="/login" push>
        <ThemedText style={{ color: theme.primary }}>Login</ThemedText>
      </Link>

      {sent && (
        <>
          <Spacer height={spacing.lg} />
          <ThemedText
            style={[
              styles.error,
              {
                color: theme.primary,
                borderColor: theme.primary,
                backgroundColor: theme.uiBackground,
              },
            ]}
          >
            If that email has an account, a reset link is on its way.
          </ThemedText>
        </>
      )}
    </ThemedView>
  );
};

export default forgotPassword;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  title: {
    textAlign: "center",
    fontSize: fontSize.lg,
    marginBottom: spacing.xl,
  },
  field: {
    width: "80%",
  },
  error: {
    textAlign: "center",
    padding: spacing.md,
    borderWidth: border.width,
    borderRadius: radius.sm,
    width: "80%",
  },
});
