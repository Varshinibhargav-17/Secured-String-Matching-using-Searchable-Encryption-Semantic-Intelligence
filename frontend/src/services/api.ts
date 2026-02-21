import type { SearchResult } from "../types";

const BASE_URL = "http://127.0.0.1:8000";

export const uploadDocument = async (content: string) => {
  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  return res.json();
};

export const searchDocuments = async (
  query: string
): Promise<{ results: SearchResult[] }> => {
  const res = await fetch(`${BASE_URL}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  return res.json();
};