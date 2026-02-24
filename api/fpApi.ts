import { RAPIDAPI_HOST, RAPIDAPI_KEY } from "../config/secrets";

const BASE = `https://${RAPIDAPI_HOST}/api/v2`;

type QueryValue = string | number | boolean | null | undefined;
type Query = Record<string, QueryValue>;

function buildQueryString(query?: Query): string {
  if (!query) return "";
  const params = new URLSearchParams();

  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null) continue;
    params.set(k, String(v));
  }

  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export async function fpGet<T>(
  path: string,
  query?: Query,
  signal?: AbortSignal
): Promise<T> {
  const qs = buildQueryString(query);

  const res = await fetch(`${BASE}${path}${qs}`, {
    method: "GET",
    signal,
    headers: {
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
  });

  if (!res.ok) {
    const body = (await res.text().catch(() => "")).trim();
    throw new Error(`FP API ${res.status} ${res.statusText}${body ? ` - ${body}` : ""}`);
  }

  return (await res.json()) as T;
}