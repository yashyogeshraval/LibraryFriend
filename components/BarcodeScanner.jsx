import { useRef } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  spacing,
  radius,
  border,
  fontSize,
  fontWeight,
} from "../constants/tokens";
import { useTheme } from "../hooks/useTheme";

import ThemedText from "./ThemedText";
import ThemedButton from "./ThemedButton";
import Spacer from "./Spacer";

const BarcodeScanner = ({ isVisible, onClose, onScanned }) => {
  const { theme } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();

  const hasScanned = useRef(false);

  const handleBarcodeScanned = ({ data }) => {
    if (hasScanned.current) return;

    const isbn = data.replace(/\D/g, "");

    if (!isbn.startsWith("978") && !isbn.startsWith("979")) return;

    hasScanned.current = true;
    onScanned(isbn);
  };

  const handleClose = () => {
    hasScanned.current = false;
    onClose();
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      onRequestClose={handleClose}
      onShow={() => (hasScanned.current = false)}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: "#000" }]}>
        {permission?.granted ? (
          <View style={styles.cameraWrapper}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ["ean13"] }}
              onBarcodeScanned={handleBarcodeScanned}
            />
            <View style={styles.overlay} pointerEvents="none">
              <View
                style={[styles.scanWindow, { borderColor: theme.primary }]}
              />
              <Spacer height={spacing.lg} />
              <ThemedText style={styles.hint}>
                Point at the barcode on the back of the book
              </ThemedText>
            </View>
          </View>
        ) : (
          <View style={styles.permissionBox}>
            <ThemedText style={styles.hint}>
              LibraryFriend needs the camera to scan barcodes.
            </ThemedText>
            <Spacer height={spacing.lg} />
            <ThemedButton onPress={requestPermission}>
              <ThemedText style={{ color: theme.buttonText }}>
                Allow Camera
              </ThemedText>
            </ThemedButton>
          </View>
        )}

        <Pressable
          accessibilityLabel="Close Scanner"
          onPress={handleClose}
          style={[styles.closeButton, { backgroundColor: theme.uiBackground }]}
        >
          <MaterialCommunityIcons name="close" size={28} color={theme.text} />
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
};

export default BarcodeScanner;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cameraWrapper: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  scanWindow: {
    width: "80%",
    height: 160,
    borderWidth: border.thick,
    borderRadius: radius.md,
  },
  hint: {
    color: "#FFFFFF",
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    textAlign: "center",
  },
  permissionBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  closeButton: {
    position: "absolute",
    top: spacing.xxxl,
    right: spacing.lg,
    borderRadius: radius.pill,
    padding: spacing.sm,
  },
});
