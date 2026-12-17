
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../../authContext";

const API = "http://localhost:3000";

const RepositoryDetails = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();

  const [repository, setRepository] = useState(null);
  const [issues, setIssues] = useState([]);
  const [comments, setComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [editingComment, setEditingComment] = useState(null);
  const [editContent, setEditContent] = useState("");

  const [labels, setLabels] = useState([]);
  const [labelName, setLabelName] = useState("");
  const [labelColor, setLabelColor] = useState("#1f6feb");

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  // ISSUE SEARCH AND FILTER STATES
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");

  const token = localStorage.getItem("token");

  const ownerId = repository?.owner?._id || repository?.owner;

  const isOwner =
    currentUser &&
    ownerId &&
    String(currentUser?._id || currentUser?.id || currentUser) ===
      String(ownerId);

  const getUserId = (user) =>
    String(user?._id || user?.id || user);

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  // FETCH DATA
  const fetchData = async () => {
    try {
      const repoResponse = await fetch(`${API}/repo/${id}`);
      const repoData = await repoResponse.json();

      if (!repoResponse.ok) {
        throw new Error("Unable to fetch repository");
      }

      const repo = Array.isArray(repoData)
        ? repoData[0]
        : repoData.repository || repoData;

      setRepository(repo);

      const [issueResponse, labelResponse] = await Promise.all([
        fetch(`${API}/repo/${id}/issues`),
        fetch(`${API}/repo/${id}/labels`),
      ]);

      const issueData = await issueResponse.json();
      const labelData = await labelResponse.json();

      if (!issueResponse.ok) {
        throw new Error("Unable to fetch issues");
      }

      if (!labelResponse.ok) {
        throw new Error("Unable to fetch labels");
      }

      setIssues(issueData);
      setLabels(labelData);

      const commentsData = {};

      await Promise.all(
        issueData.map(async (issue) => {
          const response = await fetch(
            `${API}/issues/${issue._id}/comments`
          );

          commentsData[issue._id] = response.ok
            ? await response.json()
            : [];
        })
      );

      setComments(commentsData);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  // CREATE ISSUE
  const handleCreateIssue = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      setError("Please enter title and description.");
      return;
    }

    try {
      setCreating(true);
      setError("");

      const response = await fetch(`${API}/repo/${id}/issues`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Issue creation failed");
      }

      setTitle("");
      setDescription("");
      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  // CREATE LABEL
  const handleCreateLabel = async (e) => {
    e.preventDefault();

    if (!labelName.trim()) {
      setError("Enter a label name.");
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API}/repo/${id}/labels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        body: JSON.stringify({
          name: labelName.trim(),
          color: labelColor,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Label creation failed");
      }

      setLabelName("");
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE LABEL
  const handleDeleteLabel = async (labelId) => {
    if (!window.confirm("Delete this label?")) return;

    try {
      const response = await fetch(`${API}/labels/${labelId}`, {
        method: "DELETE",
        headers: authHeaders,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Label deletion failed");
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // ASSIGN LABEL
  const handleAssignLabel = async (issueId, labelId) => {
    try {
      const response = await fetch(
        `${API}/issues/${issueId}/labels/${labelId}`,
        {
          method: "POST",
          headers: authHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to assign label");
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // REMOVE LABEL FROM ISSUE
  const handleRemoveLabel = async (issueId, labelId) => {
    try {
      const response = await fetch(
        `${API}/issues/${issueId}/labels/${labelId}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove label");
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // UPDATE ISSUE STATUS
  const handleToggleStatus = async (issue) => {
    try {
      const newStatus =
        issue.status === "open" ? "closed" : "open";

      const response = await fetch(
        `${API}/repo/${id}/issues/${issue._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE ISSUE
  const handleDeleteIssue = async (issueId) => {
    if (!window.confirm("Are you sure you want to delete this issue?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/repo/${id}/issues/${issueId}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Issue deletion failed");
      }

      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  // ADD COMMENT
  const handleAddComment = async (e, issueId) => {
    e.preventDefault();

    const content = commentInputs[issueId]?.trim();

    if (!content) return;

    try {
      const response = await fetch(
        `${API}/issues/${issueId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders,
          },
          body: JSON.stringify({ content }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add comment");
      }

      setCommentInputs((prev) => ({
        ...prev,
        [issueId]: "",
      }));

      await fetchComments(issueId);
    } catch (err) {
      setError(err.message);
    }
  };

  // REFRESH COMMENTS
  const fetchComments = async (issueId) => {
    const response = await fetch(
      `${API}/issues/${issueId}/comments`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error("Unable to fetch comments");
    }

    setComments((prev) => ({
      ...prev,
      [issueId]: data,
    }));
  };

  // START EDIT
  const handleEditClick = (comment) => {
    setEditingComment(comment._id);
    setEditContent(comment.content);
  };

  // SAVE EDIT
  const handleUpdateComment = async (e, commentId, issueId) => {
    e.preventDefault();

    if (!editContent.trim()) {
      setError("Comment cannot be empty!");
      return;
    }

    try {
      const response = await fetch(
        `${API}/comments/${commentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders,
          },
          body: JSON.stringify({
            content: editContent.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Comment update failed");
      }

      setEditingComment(null);
      setEditContent("");
      setError("");

      await fetchComments(issueId);
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE COMMENT
  const handleDeleteComment = async (commentId, issueId) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      const response = await fetch(
        `${API}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: authHeaders,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Comment deletion failed");
      }

      await fetchComments(issueId);
    } catch (err) {
      setError(err.message);
    }
  };

  // ISSUE COUNTS
  const openIssues = issues.filter(
    (issue) => issue.status === "open"
  ).length;

  const closedIssues = issues.length - openIssues;

  // FILTER ISSUES
  const filteredIssues = issues.filter((issue) => {
    const matchesSearch = issue.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || issue.status === statusFilter;

    const matchesLabel =
      labelFilter === "all" ||
      (issue.labels || []).some(
        (label) =>
          String(label._id || label) === String(labelFilter)
      );

    return matchesSearch && matchesStatus && matchesLabel;
  });

  if (loading) return <h2>Loading repository...</h2>;
  if (!repository) return <h2>Repository not found!</h2>;

  return (
    <div style={pageStyle}>
      <h1>{repository.name}</h1>

      <p>{repository.description || "No description available"}</p>

      <p>
        Visibility: {repository.visibility ? "Public" : "Private"}
      </p>

      <hr style={{ borderColor: "#30363d" }} />

      <h2>Issues</h2>

      <p>
        <span style={{ color: "#3fb950" }}>{openIssues} Open</span>
        {" | "}
        <span style={{ color: "#8b949e" }}>{closedIssues} Closed</span>
      </p>

      {error && <p style={{ color: "#f85149" }}>{error}</p>}

      {isOwner && (
        <>
          <form onSubmit={handleCreateIssue} style={formStyle}>
            <h3>Create a new issue</h3>

            <input
              type="text"
              placeholder="Issue title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={inputStyle}
            />

            <textarea
              placeholder="Describe the issue..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="4"
              style={inputStyle}
            />

            <button type="submit" disabled={creating} style={buttonStyle}>
              {creating ? "Creating..." : "Create Issue"}
            </button>
          </form>

          <form onSubmit={handleCreateLabel} style={formStyle}>
            <h3>Create Repository Label</h3>

            <input
              type="text"
              placeholder="Label name (Bug, Feature, Enhancement...)"
              value={labelName}
              onChange={(e) => setLabelName(e.target.value)}
              style={inputStyle}
            />

            <div style={{ marginBottom: "12px" }}>
              <label>Select label color: </label>
              <input
                type="color"
                value={labelColor}
                onChange={(e) => setLabelColor(e.target.value)}
              />
            </div>

            <button type="submit" style={buttonStyle}>
              Create Label
            </button>
          </form>

          <div style={formStyle}>
            <h3>Repository Labels ({labels.length})</h3>

            {labels.length === 0 ? (
              <p>No labels created yet.</p>
            ) : (
              labels.map((label) => (
                <span key={label._id} style={labelStyle(label.color)}>
                  {label.name}

                  <button
                    onClick={() => handleDeleteLabel(label._id)}
                    style={smallDeleteStyle}
                    title="Delete label"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </>
      )}

      <h3>All Issues ({filteredIssues.length} of {issues.length})</h3>

      {/* SEARCH AND FILTER SECTION */}
      <div style={filterStyle}>
        <input
          type="text"
          placeholder="Search issues by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={inputStyle}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={selectStyle}
        >
          <option value="all">All Status</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={labelFilter}
          onChange={(e) => setLabelFilter(e.target.value)}
          style={selectStyle}
        >
          <option value="all">All Labels</option>

          {labels.map((label) => (
            <option key={label._id} value={label._id}>
              {label.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          style={cancelButtonStyle}
          onClick={() => {
            setSearchTerm("");
            setStatusFilter("all");
            setLabelFilter("all");
          }}
        >
          Reset Filters
        </button>
      </div>

      {filteredIssues.length === 0 ? (
        <p>No matching issues found.</p>
      ) : (
        filteredIssues.map((issue) => (
          <div key={issue._id} style={issueStyle}>
            <h3>{issue.title}</h3>

            <p style={{ color: "#8b949e" }}>
              {issue.description}
            </p>

            <span
              style={{
                color: issue.status === "open" ? "#3fb950" : "#8b949e",
              }}
            >
              ● {issue.status.toUpperCase()}
            </span>

            <div style={{ marginTop: "15px" }}>
              <strong>Labels: </strong>

              {(issue.labels || []).length === 0 ? (
                <span style={{ color: "#8b949e" }}>No labels</span>
              ) : (
                issue.labels.map((label) => (
                  <span
                    key={label._id || label}
                    style={labelStyle(label.color)}
                  >
                    {label.name || "Label"}

                    {isOwner && (
                      <button
                        onClick={() =>
                          handleRemoveLabel(issue._id, label._id)
                        }
                        style={smallDeleteStyle}
                        title="Remove label"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))
              )}
            </div>

            {isOwner && (
              <>
                <div style={{ marginTop: "12px" }}>
                  <label>Assign label: </label>

                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAssignLabel(issue._id, e.target.value);
                        e.target.value = "";
                      }
                    }}
                    style={selectStyle}
                  >
                    <option value="">Select a label</option>

                    {labels
                      .filter(
                        (label) =>
                          !(issue.labels || []).some(
                            (assigned) =>
                              String(assigned._id || assigned) ===
                              String(label._id)
                          )
                      )
                      .map((label) => (
                        <option key={label._id} value={label._id}>
                          {label.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div style={{ marginTop: "15px" }}>
                  <button
                    onClick={() => handleToggleStatus(issue)}
                    style={buttonStyle}
                  >
                    {issue.status === "open" ? "Close Issue" : "Reopen Issue"}
                  </button>

                  <button
                    onClick={() => handleDeleteIssue(issue._id)}
                    style={deleteButtonStyle}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}

            <hr style={{ borderColor: "#30363d", margin: "20px 0" }} />

            <h4>Comments ({comments[issue._id]?.length || 0})</h4>

            {(comments[issue._id] || []).map((comment) => {
              const isCommentOwner =
                currentUser &&
                getUserId(comment.user) === getUserId(currentUser);

              return (
                <div key={comment._id} style={commentStyle}>
                  {editingComment === comment._id ? (
                    <form
                      onSubmit={(e) =>
                        handleUpdateComment(e, comment._id, issue._id)
                      }
                    >
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows="3"
                        style={inputStyle}
                      />

                      <button type="submit" style={buttonStyle}>
                        Save
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingComment(null);
                          setEditContent("");
                        }}
                        style={cancelButtonStyle}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <p>{comment.content}</p>

                      <small style={{ color: "#8b949e" }}>
                        {new Date(comment.createdAt).toLocaleString()}
                      </small>

                      {isCommentOwner && (
                        <div style={{ marginTop: "10px" }}>
                          <button
                            onClick={() => handleEditClick(comment)}
                            style={buttonStyle}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteComment(comment._id, issue._id)
                            }
                            style={deleteButtonStyle}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            <form
              onSubmit={(e) => handleAddComment(e, issue._id)}
              style={{ marginTop: "15px" }}
            >
              <textarea
                placeholder="Write a comment..."
                rows="2"
                value={commentInputs[issue._id] || ""}
                onChange={(e) =>
                  setCommentInputs((prev) => ({
                    ...prev,
                    [issue._id]: e.target.value,
                  }))
                }
                style={inputStyle}
              />

              <button type="submit" style={buttonStyle}>
                Add Comment
              </button>
            </form>
          </div>
        ))
      )}
    </div>
  );
};

const pageStyle = {
  padding: "30px",
  color: "white",
  background: "#0d1117",
  minHeight: "100vh",
};

const formStyle = {
  background: "#161b22",
  border: "1px solid #30363d",
  padding: "20px",
  borderRadius: "8px",
  marginBottom: "25px",
};

const issueStyle = {
  background: "#161b22",
  border: "1px solid #30363d",
  padding: "18px",
  marginBottom: "12px",
  borderRadius: "8px",
};

const commentStyle = {
  background: "#0d1117",
  border: "1px solid #30363d",
  borderRadius: "6px",
  padding: "12px",
  marginBottom: "10px",
};

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "12px",
  marginBottom: "12px",
  background: "#0d1117",
  border: "1px solid #30363d",
  borderRadius: "6px",
  color: "white",
};

const buttonStyle = {
  padding: "9px 16px",
  background: "#238636",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

const deleteButtonStyle = {
  ...buttonStyle,
  background: "#da3633",
  marginLeft: "10px",
};

const cancelButtonStyle = {
  ...buttonStyle,
  background: "#30363d",
  marginLeft: "10px",
};

const labelStyle = (color) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  background: color || "#1f6feb",
  color: "white",
  padding: "5px 10px",
  borderRadius: "20px",
  fontSize: "12px",
  fontWeight: "bold",
  margin: "5px",
});

const smallDeleteStyle = {
  border: "none",
  background: "transparent",
  color: "white",
  cursor: "pointer",
  fontSize: "16px",
  fontWeight: "bold",
};

const selectStyle = {
  padding: "8px",
  background: "#0d1117",
  color: "white",
  border: "1px solid #30363d",
  borderRadius: "6px",
  marginLeft: "8px",
};

const filterStyle = {
  display: "flex",
  flexWrap: "wrap",
  gap: "12px",
  alignItems: "center",
  background: "#161b22",
  border: "1px solid #30363d",
  padding: "15px",
  borderRadius: "8px",
  marginBottom: "20px",
};

export default RepositoryDetails;
