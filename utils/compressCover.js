import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

export const compressCover = async (uri) => {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: 300 });

  const image = await context.renderAsync();
  const result = await image.saveAsync({
    base64: true,
    compress: 0.6,
    format: SaveFormat.JPEG,
  });

  return result.base64;
};
