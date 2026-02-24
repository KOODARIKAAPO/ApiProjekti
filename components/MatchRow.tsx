import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { Prediction } from "../types/FpResponse";
import { formatOdds, getConfidenceMetrics } from "../utils/fpUtils";

type Props = {
  item: Prediction;
};

export default function MatchRow({ item }: Props) {
  const metrics = getConfidenceMetrics(item);
  const oddsText = formatOdds(item);

  const metaText = [
    item.competition_name ?? "Unknown competition",
    item.federation,
    item.market,
  ]
    .filter(Boolean)
    .join(" • ");

  const predictionText = `Prediction: ${item.prediction ?? "-"} • Pick implied: ${metrics.pickPct}%`;

  const strongestText = metrics.strongest.key
    ? `Strongest market: ${metrics.strongest.pct}% (${metrics.strongest.key})`
    : `Strongest market: ${metrics.strongest.pct}%`;

  const timeText = new Date(item.start_date).toLocaleString();

  return (
    <View style={[styles.card, item.is_expired && styles.expired]}>
      <Text style={styles.teams} numberOfLines={1}>
        {item.home_team} vs {item.away_team}
      </Text>

      <Text style={styles.meta} numberOfLines={1}>
        {metaText}
      </Text>

      <Text style={styles.pick} numberOfLines={1}>
        {predictionText}
      </Text>

      <View style={styles.grid}>
        <Text style={styles.metric}>{strongestText}</Text>
      </View>

      {oddsText ? (
        <Text style={styles.odds} numberOfLines={2}>
          Odds: {oddsText}
        </Text>
      ) : null}

      <Text style={styles.time} numberOfLines={1}>
        {timeText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#ddd",
  },
  expired: {
    opacity: 0.55,
  },
  teams: {
    fontSize: 16,
    fontWeight: "800",
    color: "#000",
  },
  meta: {
    marginTop: 6,
    color: "#444",
  },
  pick: {
    marginTop: 6,
    color: "#111",
    fontWeight: "600",
  },
  grid: {
    marginTop: 8,
    gap: 4,
  },
  metric: {
    color: "#222",
  },
  odds: {
    marginTop: 8,
    color: "#555",
  },
  time: {
    marginTop: 8,
    color: "#555",
  },
});