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

const Register = () => {
  const { theme } = useTheme();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const { register } = useUser();

  const handleSubmit = async () => {
    setError(null);
    try {
      await register(email, password, firstName, lastName);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText title={true} style={styles.title}>
        Register an Account
      </ThemedText>

      <ThemedTextInput
        placeholder="John"
        style={styles.field}
        autoCorrect={false}
        onChangeText={setFirstName}
        value={firstName}
      />

      <Spacer height={spacing.lg} />

      <ThemedTextInput
        placeholder="Seedofapple"
        style={styles.field}
        autoCorrect={false}
        onChangeText={setLastName}
        value={lastName}
      />

      <Spacer height={spacing.lg} />

      <ThemedTextInput
        placeholder="example@company.com"
        style={styles.field}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setEmail}
        value={email}
      />

      <Spacer height={spacing.lg} />

      <ThemedTextInput
        placeholder="Password"
        style={styles.field}
        onChangeText={setPassword}
        value={password}
        secureTextEntry
      />

      <Spacer height={spacing.xl} />

      <ThemedButton onPress={handleSubmit} style={styles.field}>
        <ThemedText style={{ color: theme.buttonText }}>Register</ThemedText>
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
        <ThemedText style={{ color: theme.primary }}>Login instead</ThemedText>
      </Link>
    </ThemedView>
  );
};

export default Register;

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
