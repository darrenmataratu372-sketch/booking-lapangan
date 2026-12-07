import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { colors, radius, space, type } from "../theme";

type Props = TextInputProps & { label: string };

export default function Field({ label, style, ...rest }: Props) {
  const [fokus, setFokus] = useState(false);
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...rest}
        placeholderTextColor={colors.inkMuted}
        selectionColor={colors.primary}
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

const styles = StyleSheet.create({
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
  inputFokus: { borderColor: colors.primary },
});
