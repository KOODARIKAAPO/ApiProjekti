import React, { useEffect, useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";

type Props = {
  defaultValue?: string;
  onSearch: (value: string) => void;
  debounceMs?: number;
};

export default function Search({
  defaultValue = "",
  onSearch,
  debounceMs = 300,
}: Props) {
  const [value, setValue] = useState<string>(defaultValue);

  useEffect(() => {
    const t = setTimeout(() => onSearch(value.trim()), debounceMs);
    return () => clearTimeout(t);
  }, [value, onSearch, debounceMs]);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Search team or competition..."
        value={value}
        onChangeText={setValue}
        autoCapitalize="none"
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    marginHorizontal: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
});