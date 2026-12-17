import { createContext, useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  reauthenticateWithCredential,
  updatePassword,
  sendPasswordResetEmail,
  deleteUser,
  EmailAuthProvider,
} from "firebase/auth";
import { doc, setDoc, updateDoc } from "firebase/firestore";

import { getAuthErrorMessage } from "../utils/getAuthErrorMessage";

export const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  async function login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      return userCredential.user;
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  async function ResetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }
  async function register(email, password, firstName, lastName) {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      const newUser = userCredential.user;
      const fullName = firstName.trim() + " " + lastName.trim();

      await updateProfile(newUser, {
        displayName: fullName,
      });

      await setDoc(doc(db, "users", newUser.uid), {
        uid: newUser.uid,
        email: email,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        displayName: fullName,
        createdAt: new Date().toISOString(),
      });

      return newUser;
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
  }

  async function updateDisplayName(name) {
    try {
      await updateProfile(auth.currentUser, { displayName: name.trim() });
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        displayName: name.trim(),
      });
      setUser({ ...auth.currentUser });
    } catch (error) {
      throw new Error(error.message);
    }
  }

  async function changeUserPassword(oldPassword, newPassword) {
    try {
      await reauthenticate(oldPassword);
      await updatePassword(auth.currentUser, newPassword);
    } catch (error) {
      throw new Error(error.message);
    }
  }

  async function deleteAccount() {
    try {
      await deleteUser(auth.currentUser);
    } catch (error) {
      throw new Error(error.message);
    }
  }

  async function reauthenticate(password) {
    try {
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email,
        password,
      );
      await reauthenticateWithCredential(auth.currentUser, credential);
    } catch (error) {
      throw new Error(error.message);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecked(true);
    });

    return unsubscribe;
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        authChecked,
        login,
        register,
        logout,
        ResetPassword,
        updateDisplayName,
        changeUserPassword,
        reauthenticate,
        deleteAccount,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}
