import { Redirect } from "expo-router";

import { useUser } from "../hooks/useUser";
import ThemedLoaderPage from "../components/ThemedLoaderPage";

const Home = () => {
  const { user, authChecked } = useUser();

  if (!authChecked) {
    return <ThemedLoaderPage />;
  }

  if (user) {
    return <Redirect href="/booklists" />;
  }

  return <Redirect href="/login" />;
};

export default Home;
