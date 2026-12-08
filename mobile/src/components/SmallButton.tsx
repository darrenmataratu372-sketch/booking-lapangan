import { Pressable, StyleSheet, Text } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { radius } from "../theme";

type Props = {
  title: string;
  onPress: () => void;
  tone?: "primary" | "danger" | "neutral";
  filled?: boolean;
  disabled?: boolean;
};

export default function SmallButton({
  title,
  onPress,
  tone = "primary",
  filled = false,
  disabled = false,
}: Props) {
  const { colors, isDark } = useTheme();
  const WARNA = {
    primary: isDark ? colors.success : colors.primary,
    danger: colors.danger,
    neutral: colors.inkSoft,
  };
  const warna = WARNA[tone];
  // Di mode gelap, warna isian lebih terang sehingga teksnya perlu gelap
  const teksIsian = isDark && tone !== "primary" ? colors.bg : colors.onPrimary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.tombol,
        { borderColor: warna },
        filled && {
          backgroundColor:
            tone === "primary" && isDark ? colors.primary : warna,
          borderColor: tone === "primary" && isDark ? colors.primary : warna,
        },
        pressed && styles.tekan,
        disabled && styles.mati,
      ]}
    >
      <Text
        style={[styles.teks, { color: warna }, filled && { color: teksIsian }]}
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
