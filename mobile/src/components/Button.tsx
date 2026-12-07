import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, radius, type } from "../theme";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "outline";
};

export default function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
}: Props) {
  const mati = disabled || loading;
  const outline = variant === "outline";
  return (
    <Pressable
      onPress={onPress}
      disabled={mati}
      style={({ pressed }) => [
        styles.tombol,
        outline ? styles.outline : styles.primary,
        pressed && (outline ? styles.outlineTekan : styles.primaryTekan),
        mati && styles.mati,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.primary : colors.onPrimary} />
      ) : (
        <Text style={[styles.teks, outline && styles.teksOutline]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tombol: {
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.primary },
  primaryTekan: { backgroundColor: colors.primaryPressed },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  outlineTekan: { backgroundColor: colors.primarySoft },
  mati: { opacity: 0.6 },
  teks: { ...type.body, fontWeight: "600", color: colors.onPrimary },
  teksOutline: { color: colors.primary },
});