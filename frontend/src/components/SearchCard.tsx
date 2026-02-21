import { useState } from "react";
import { searchDocuments } from "../services/api";
import type { SearchResult } from "../types";

const SearchCard = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);

  const handleSearch = async () => {
    const data = await searchDocuments(query);
    setResults(data.results ?? []);
  };

  return (
    <div className="bg-white shadow rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-3">Search</h2>
      <div className="flex gap-2">
        <input
          className="flex-1 border rounded-lg p-2"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter search query..."
        />
        <button
          onClick={handleSearch}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
        >
          Search
        </button>
      </div>

      <div className="mt-4">
        {results.map((doc) => (
          <div
            key={doc.doc_id}
            className="bg-gray-50 border rounded-lg p-4 mb-3"
          >
            <p className="text-sm text-gray-500">
              Score: {doc.score.toFixed(4)}
            </p>
            <p className="mt-1 text-gray-800">{doc.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchCard;