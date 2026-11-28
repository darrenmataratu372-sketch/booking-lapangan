import { memo } from "react";
import { StyleProp } from "react-native";
import { Image, ImageStyle } from "expo-image";

type Props = {
  uri: string;
  style?: StyleProp<ImageStyle>;
  prioritas?: "low" | "normal" | "high";
};

// Blurhash abu-abu netral sebagai placeholder selama gambar dimuat
const PLACEHOLDER = "L5H2EC=PM+yV0g-mq.wG9c010J}I";

function OptimizedImage({ uri, style, prioritas = "normal" }: Props) {
  return (
    <Image
      source={{ uri }}
      style={style}
      contentFit="cover"
      placeholder={{ blurhash: PLACEHOLDER }}
      transition={200}
      cachePolicy="disk"
      recyclingKey={uri}
      priority={prioritas}
    />
  );
}

export default memo(OptimizedImage);
