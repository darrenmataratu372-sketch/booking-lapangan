import { useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { Palette } from "../palette";
import { radius, space, type } from "../theme";

type Props = TextInputProps & { label: string };

export default function Field({ label, style, ...rest }: Props) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => buatStyles(colors, isDark), [colors, isDark]);
  const [fokus, setFokus] = useState(false);
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...rest}
        placeholderTextColor={colors.inkMuted}
        selectionColor={isDark ? colors.success : colors.primary}
        keyboardAppearance={isDark ? "dark" : "light"}
        onFocus={(e) => {
          setFokus(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFokus(false);
          rest.onBlur?.(e);
        }}
        style={[
          styles.input,
          rest.multiline && styles.multiline,
          fokus && styles.inputFokus,
          style,
        ]}
      />
    </View>
  );
}

const buatStyles = (colors: Palette, isDark: boolean) =>
  StyleSheet.create({
    wrap: { marginBottom: space.lg },
    label: {
      ...type.label,
      color: colors.inkSoft,
      textTransform: "uppercase",
      marginBottom: space.sm,
    },
    input: {
      ...type.body,
      backgroundColor: colors.surface,
      color: colors.ink,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radius.md,
      paddingHorizontal: space.lg,
      paddingVertical: 14,
    },
    multiline: { minHeight: 96, textAlignVertical: "top" },
    inputFokus: { borderColor: isDark ? colors.success : colors.primary },
  });
