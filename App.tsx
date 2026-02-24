import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import Header from "./components/Header";
import Search from "./components/Search";
import MatchRow from "./components/MatchRow";

import { fpGet } from "./api/fpApi";
import type { Prediction, PredictionsResponse } from "./types/FpResponse";
import { confidencePct, matchText } from "./utils/fpUtils";

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  // API filtterit (kovakoodattu)
  const [market] = useState<string>("classic");
  const [federation] = useState<string>("UEFA");

  // Haku
  const [query, setQuery] = useState<string>("");

  // Data + UI
  const [all, setAll] = useState<Prediction[]>([]);
  const [sortByConfidence, setSortByConfidence] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // peru vanha pyyntö jos on vielä kesken, ennen uuden tekemistä
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);

    fpGet<PredictionsResponse>(
      "/predictions",
      {
        iso_date: todayIsoDate(),
        market,
        federation,
        // jos API tukee hakua serverillä, lisää tähän esim:
        // q: query.trim(),
      },
      controller.signal
    )
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setAll(list.filter((p) => !p.is_expired));
      })
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        setAll([]);
      })
      .finally(() => {
        if (controllerRef.current === controller) setLoading(false);
      });

    return () => controller.abort();
  }, [query, market, federation]);
    //memoa käytetään jotta api-kutsua ei luoda uudelleen joka renderissä.
  const filtered = useMemo<Prediction[]>(() => {
    const q = query.trim().toLowerCase();
    let list = all;

    if (q.length > 0) {
      list = list.filter((p) => matchText(p).includes(q));
    }

    const sorted = [...list];
    if (sortByConfidence) {
      sorted.sort((a, b) => confidencePct(b) - confidencePct(a));
    } else {
      sorted.sort((a, b) => a.start_date.localeCompare(b.start_date));
    }

    return sorted;
  }, [all, query, sortByConfidence]);

  return (
    <View style={styles.container}>
      <Header
        title="Tehtaan takuu"
        subtitle={`${federation} • ${market} • ${sortByConfidence ? "Confidence" : "Time"}`}
      />

      <Search defaultValue={query} onSearch={setQuery} />

      <View style={styles.controls}>
        <Pressable style={styles.button} onPress={() => setSortByConfidence((v) => !v)}>
          <Text style={styles.buttonText}>
            Sort: {sortByConfidence ? "Confidence" : "Time"}
          </Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => setQuery("")}>
          <Text style={styles.buttonText}>Show all</Text>
        </Pressable>
      </View>

      {loading ? <Text style={styles.info}>Loading…</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!loading && !error && filtered.length === 0 ? (
        <Text style={styles.info}>No matches found.</Text>
      ) : null}

      <FlatList<Prediction>
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <MatchRow item={item} />}
        contentContainerStyle={{ paddingTop: 8 }}
      />

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    marginTop: 32,
    marginHorizontal: 12,
    marginBottom: 12,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    marginHorizontal: 12,
  },
  button: {
    backgroundColor: "#111",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
  info: {
    paddingVertical: 8,
    color: "#333",
  },
  error: {
    paddingVertical: 8,
    color: "crimson",
  },
});