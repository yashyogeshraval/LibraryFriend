import { View } from "react-native";
import { spacing } from "../constants/tokens";

const Spacer = ({ width = "100%", height = spacing.xl }) => {
  return <View style={{ width, height }} />;
};

export default Spacer;
