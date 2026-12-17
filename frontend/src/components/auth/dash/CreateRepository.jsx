import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./createRepository.css";

const CreateRepository = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const owner = localStorage.getItem("userId");

    if (!owner) {
      setError("Please login first!");
      return;
    }

    if (!name.trim()) {
      setError("Repository name is required!");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch("https://github-full-stack-clone.onrender.com/repo/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          owner,
          name: name.trim(),
          description,
          visibility,
          content: [],
          issues: [],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Repository creation failed");
      }

    alert("Repository created successfully!");
navigate("/", { state: { refreshRepositories: true } });
    } catch (err) {
      console.error("Create Repository Error:", err);
      setError(err.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-repo-page">
      <div className="create-repo-container">
        <div className="create-repo-heading">
          <h1>Create a new repository</h1>
          <p>
            A repository contains all your project's files and version history.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Repository name *</label>
            <input
              type="text"
              placeholder="Enter repository name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <small>Choose a short and memorable name for your repository.</small>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              placeholder="Describe your repository..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="4"
            />
          </div>

          <div className="visibility-section">
            <h3>Choose visibility</h3>

            <label className="visibility-option">
              <input
                type="radio"
                name="visibility"
                checked={visibility === true}
                onChange={() => setVisibility(true)}
              />
              <span>
                <strong>Public</strong>
                <small>Anyone can see this repository.</small>
              </span>
            </label>

            <label className="visibility-option">
              <input
                type="radio"
                name="visibility"
                checked={visibility === false}
                onChange={() => setVisibility(false)}
              />
              <span>
                <strong>Private</strong>
                <small>Only you can access this repository.</small>
              </span>
            </label>
          </div>

          {error && <p className="repo-error">{error}</p>}

          <div className="repo-form-buttons">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="create-btn"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Repository"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRepository;
