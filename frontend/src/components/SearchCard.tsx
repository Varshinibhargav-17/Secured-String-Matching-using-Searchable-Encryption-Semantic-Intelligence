import { useState } from "react";
import { searchDocuments } from "../services/api";
import type { SearchResult } from "../types";

interface Props {
  secretKey: CryptoKey;
}

const SearchCard = ({ secretKey }: Props) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [message, setMessage] = useState("");

  const handleSearch = async () => {
    if (!query) {
      setMessage("Please enter a search query.");
      return;
    }
    try {
      const data = await searchDocuments(query, secretKey);
      setResults(data.results ?? []);
      setMessage("");
    } catch {
      setMessage("Search failed. Please try again.");
    }
  };

  return (
    <div className="bg-white shadow-2xl rounded-2xl p-8">
      <h2 className="text-xl font-semibold mb-4">Semantic Search</h2>

      <div className="flex gap-3">
        <input
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 
                     focus:outline-none focus:ring-2 focus:ring-black"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter secure search query..."
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button
          onClick={handleSearch}
          className="bg-black text-white px-6 py-3 rounded-xl 
                     hover:bg-gray-900 transition"
        >
          Execute Search
        </button>
      </div>

      {message && (
        <p className="text-center text-gray-600 text-sm mt-4">{message}</p>
      )}

      <div className="mt-6">
        {results.length === 0 ? (
          <p className="text-center text-gray-400 text-sm">
            No results yet. Try searching something.
          </p>
        ) : (
          results.map((doc) => (
            <div
              key={doc.doc_id}
              className="bg-gray-50 border border-gray-200 
                         rounded-xl p-4 mb-4"
            >
              <p className="text-sm text-gray-500">
                Similarity Score: {doc.score.toFixed(4)}
              </p>
              <p className="mt-2 text-gray-800">{doc.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SearchCard;