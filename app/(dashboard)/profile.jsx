import { useState } from "react";

import {
  Modal,
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  Alert,
} from "react-native";
import { useUser } from "../../hooks/useUser";
import { useBooklists } from "../../hooks/useBooklists";

import {
  spacing,
  fontSize,
  fontWeight,
  border,
  radius,
} from "../../constants/tokens";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useTheme } from "../../hooks/useTheme";

import Spacer from "../../components/Spacer";
import ThemedText from "../../components/ThemedText";
import ThemedView from "../../components/ThemedView";
import ThemedTextInput from "../../components/ThemedTextInput";
import ThemedButton from "../../components/ThemedButton";
import ThemedOptionPicker from "../../components/ThemedOptionPicker";
import ThemedCard from "../../components/ThemedCard";
import ThemedLoadingModal from "../../components/ThemedLoadingModal";

const Profile = () => {
  const { theme, themeMode, changeTheme } = useTheme();

  const { logout, user, updateDisplayName, changeUserPassword } = useUser();

  const themeOptions = ["system", "dark", "light"];

  const { deleteAccountAndData } = useBooklists();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [isSavingName, setIsSavingName] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSaveName = async () => {
    try {
      setIsSavingName(true);
      await updateDisplayName(displayName);
    } catch (error) {
      console.error("Error saving display name:", error);
      Alert.alert("Couldn't save", "Your display name wasn't updated.");
    } finally {
      setIsSavingName(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      setIsChangingPassword(true);
      await changeUserPassword(password, newPassword);
      setShowChangePasswordModal(false);
      setPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      Alert.alert("Password changed");
    } catch (error) {
      console.error("Error changing password:", error);
      Alert.alert(
        "Couldn't change password",
        "Check your current password and try again.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      await deleteAccountAndData(password);
    } catch (error) {
      console.error("Error deleting account:", error);
      Alert.alert(
        "Couldn't delete account",
        "Check your password and try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ThemedView safe={true} style={styles.container}>
      <ThemedText title={true} style={styles.superHeading}>
        Settings
      </ThemedText>
      <ScrollView
        style={{ width: "100%" }}
        showsVerticalScrollIndicator={false}
      >
        <Spacer height={spacing.lg} />

        <ThemedCard>
          <View style={styles.sectionHeadingRow}>
            <MaterialCommunityIcons
              color={theme.text}
              name="cellphone-cog"
              size={24}
            />
            <Spacer width={spacing.sm} />
            <ThemedText style={styles.heading2}>App Settings</ThemedText>
          </View>

          <Spacer height={spacing.md} />

          <ThemedText style={styles.subheading}>Change Theme</ThemedText>

          <Spacer height={spacing.sm} />

          <ThemedOptionPicker
            options={themeOptions}
            selectedValue={themeMode}
            onValueChange={changeTheme}
          />
        </ThemedCard>

        <Spacer height={spacing.lg} />

        <ThemedCard>
          <View style={styles.sectionHeadingRow}>
            <MaterialCommunityIcons
              color={theme.text}
              name="account-cog"
              size={24}
            />
            <Spacer width={spacing.sm} />
            <ThemedText style={styles.heading2}>Account Settings</ThemedText>
          </View>

          <Spacer height={spacing.md} />

          <ThemedText style={styles.subheading}>Display Name</ThemedText>

          <Spacer height={spacing.sm} />

          <ThemedTextInput
            style={styles.textInput}
            placeholder={user?.displayName}
            value={displayName}
            autoCorrect={false}
            onChangeText={setDisplayName}
          />

          <Spacer height={spacing.md} />

          <ThemedText style={styles.subheading}>Email</ThemedText>

          <Spacer height={spacing.sm} />

          <ThemedTextInput
            style={styles.textInput}
            placeholder={user?.email}
            value={user?.email}
            readOnly={true}
          />

          <Spacer height={spacing.lg} />

          <ThemedButton
            onPress={handleSaveName}
            style={styles.button}
            disabled={isSavingName}
          >
            <ThemedText style={{ color: theme.buttonText }}>
              Save Changes
            </ThemedText>
          </ThemedButton>

          <Spacer height={spacing.lg} />

          <ThemedButton
            onPress={() => setShowChangePasswordModal(true)}
            style={styles.button}
          >
            <ThemedText style={{ color: theme.buttonText }}>
              Change Password
            </ThemedText>
          </ThemedButton>

          <Spacer height={spacing.lg} />

          <ThemedButton onPress={logout} style={styles.button}>
            <ThemedText style={{ color: theme.buttonText }}>Log Out</ThemedText>
          </ThemedButton>

          <Spacer height={spacing.lg} />

          <ThemedButton
            onPress={() => setShowDeleteModal(true)}
            variant="destructive"
            style={styles.button}
          >
            <ThemedText style={{ color: theme.buttonText }}>
              Delete Account
            </ThemedText>
          </ThemedButton>
        </ThemedCard>
        <Spacer height={spacing.lg} />
      </ScrollView>
      {showDeleteModal && (
        <Modal
          visible={showDeleteModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDeleteModal(false)}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              setShowDeleteModal(false);
              setPassword("");
            }}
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
              <ThemedText title={true} style={styles.heading}>
                Delete Account
              </ThemedText>

              <Spacer height={spacing.md} />

              <ThemedText style={styles.modalBody}>
                This permanently deletes your account and every booklist, note,
                review and chat you have saved. This cannot be undone.
              </ThemedText>

              <Spacer height={spacing.lg} />

              <ThemedText style={styles.subheading}>
                Enter your password to confirm
              </ThemedText>

              <Spacer height={spacing.sm} />

              <ThemedTextInput
                style={styles.textInput}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Spacer height={spacing.xl} />

              <View style={styles.modalActions}>
                <ThemedButton
                  onPress={() => {
                    setShowDeleteModal(false);
                    setPassword("");
                  }}
                  style={styles.modalButton}
                >
                  <ThemedText style={{ color: theme.buttonText }}>
                    Cancel
                  </ThemedText>
                </ThemedButton>

                <ThemedButton
                  onPress={handleDeleteAccount}
                  variant="destructive"
                  disabled={!password || isDeleting}
                  style={styles.modalButton}
                >
                  <ThemedText style={{ color: theme.buttonText }}>
                    Delete
                  </ThemedText>
                </ThemedButton>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}
      {showChangePasswordModal && (
        <Modal
          visible={showChangePasswordModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowChangePasswordModal(false)}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              setShowChangePasswordModal(false);
              setPassword("");
              setNewPassword("");
              setConfirmNewPassword("");
            }}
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
              <ThemedText title={true} style={styles.heading}>
                Change Password
              </ThemedText>

              <Spacer height={spacing.lg} />

              <ThemedText style={styles.subheading}>
                Enter your existing password
              </ThemedText>

              <Spacer height={spacing.sm} />

              <ThemedTextInput
                style={styles.textInput}
                placeholder="Old Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <ThemedText style={styles.subheading}>
                Enter your new password
              </ThemedText>

              <Spacer height={spacing.sm} />

              <ThemedTextInput
                style={styles.textInput}
                placeholder="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <ThemedText style={styles.subheading}>
                Confirm your new password
              </ThemedText>

              <Spacer height={spacing.sm} />

              <ThemedTextInput
                style={styles.textInput}
                placeholder="Confirm New Password"
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Spacer height={spacing.xl} />

              <View style={styles.modalActions}>
                <ThemedButton
                  onPress={() => {
                    setShowChangePasswordModal(false);
                    setPassword("");
                    setNewPassword("");
                    setConfirmNewPassword("");
                  }}
                  style={styles.modalButton}
                >
                  <ThemedText style={{ color: theme.buttonText }}>
                    Cancel
                  </ThemedText>
                </ThemedButton>

                <ThemedButton
                  onPress={handleChangePassword}
                  variant="destructive"
                  disabled={
                    !(
                      password &&
                      newPassword &&
                      newPassword === confirmNewPassword
                    ) || isChangingPassword
                  }
                  style={styles.modalButton}
                >
                  <ThemedText style={{ color: theme.buttonText }}>
                    Set Password
                  </ThemedText>
                </ThemedButton>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      )}
      <ThemedLoadingModal
        isVisible={isSavingName || isChangingPassword || isDeleting}
      />
    </ThemedView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "flex-start",
    paddingLeft: spacing.xl,
    paddingRight: spacing.xl,
    paddingBottom: 0,
  },
  superHeading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.xxl,
  },
  sectionHeadingRow: {
    width: "100%",
    flexDirection: "row",
  },
  heading: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.lg,
  },
  heading2: {
    fontWeight: fontWeight.bold,
    fontSize: fontSize.md,
  },
  subheading: {
    paddingTop: spacing.md,
    fontSize: fontSize.md,
  },
  textInput: {
    width: "100%",
  },
  button: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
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
  modalBody: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    opacity: 0.8,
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
