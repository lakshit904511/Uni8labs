import { useState, useEffect, useRef } from "react";
import "./App.css";

// Backend URL from env (Vite)
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL.replace(/\/$/, "");

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [message, setMessage] = useState("");
  const fileInputRef = useRef(null);

  // Fetch all documents
  const fetchDocuments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/documents`);
      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      console.log("Error fetching documents");
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Handle file change
const allowedTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (!allowedTypes.includes(file.type)) {
    setMessage("Allowed files: PDF, Word, Excel, PowerPoint");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    return;
  }

  setMessage("");
  setSelectedFile(file);
};
  // Upload file
  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a PDF file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${API_BASE_URL}/documents/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Upload failed");
        return;
      }

      // Show success
      setMessage("File uploaded successfully ✅");

      // Refresh list
      fetchDocuments();

      // Clear fields after 3 seconds
      setTimeout(() => {
        setMessage("");
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }, 3000);

    } catch (error) {
      setMessage("Upload failed");
    }
  };

  // Delete document
  const handleDelete = async (id) => {
    try {
      await fetch(`${API_BASE_URL}/documents/${id}`, {
        method: "DELETE",
      });
      fetchDocuments();
    } catch (error) {
      console.log("Delete failed");
    }
  };

  return (
    <div className="container">
      <h1>Medical Documents Portal</h1>

      {/* Upload Section */}
      <div className="card">
        <h2>Upload Document</h2>

        <input
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
          ref={fileInputRef}
          onChange={handleFileChange}
        />

        <button type="button" onClick={handleUpload}>
          Upload
        </button>

        {message && <p className="message">{message}</p>}
      </div>

      {/* Documents List */}
      <div className="card">
        <h2>Uploaded Documents</h2>

        {documents.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <ul className="doc-list">
            {documents.map((doc) => (
              <li key={doc._id} className="doc-item">
                <span>{doc.filename}</span>

                <div>
                  <a
                    href={`${API_BASE_URL}/documents/${doc._id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <button className="btn secondary">View</button>
                  </a>

                  <button
                    className="btn danger"
                    onClick={() => handleDelete(doc._id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
