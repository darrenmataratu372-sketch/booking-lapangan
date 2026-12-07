import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius } from "../theme";

type Props = {
  title: string;
  onPress: () => void;
  tone?: "primary" | "danger" | "neutral";
  filled?: boolean;
  disabled?: boolean;
};

const WARNA = {
  primary: colors.primary,
  danger: colors.danger,
  neutral: colors.inkSoft,
};

export default function SmallButton({
  title,
  onPress,
  tone = "primary",
  filled = false,
  disabled = false,
}: Props) {
  const warna = WARNA[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.tombol,
        { borderColor: warna },
        filled && { backgroundColor: warna },
        pressed && styles.tekan,
        disabled && styles.mati,
      ]}
    >
      <Text
        style={[
          styles.teks,
          { color: warna },
          filled && { color: colors.onPrimary },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tombol: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: radius.sm + 2,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  teks: { fontSize: 14, fontWeight: "600" },
  tekan: { opacity: 0.75 },
  mati: { opacity: 0.4 },
});
