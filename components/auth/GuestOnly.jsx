import { useUser } from "../../hooks/useUser";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import ThemedLoaderPage from "../ThemedLoaderPage";

const GuestOnly = ({ children }) => {
  const { user, authChecked } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (authChecked && user !== null) {
      router.replace("/booklists");
    }
  }, [user, authChecked]);

  if (!authChecked || user) {
    return <ThemedLoaderPage />;
  }

  return children;
};

export default GuestOnly;
