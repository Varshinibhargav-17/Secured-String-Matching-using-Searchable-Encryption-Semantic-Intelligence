import { useState } from "react";

const UploadCard = () => {
  const [content, setContent] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault(); // prevents multiple submissions

    // 🛑 Frontend validation
    if (!content.trim()) {
      setMessage("Please enter document content before uploading.");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Upload failed.");
        return;
      }

      setMessage(data.message);
      setContent(""); // clear input after success

    } catch (error) {
      setMessage("Server error. Please try again.");
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Upload Document</h2>

      <form onSubmit={handleUpload}>
        <textarea
          className="w-full border rounded p-2 mb-4"
          rows={4}
          placeholder="Enter document text..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Upload
        </button>
      </form>

      {message && (
        <p className="mt-3 text-sm text-gray-700">{message}</p>
      )}
    </div>
  );
};

export default UploadCard;