
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../../../../Navbar";
import "./profile.css";
import { UnderlineNav } from "@primer/react";
import { BookIcon, RepoIcon } from "@primer/octicons-react";
import HeatMapProfile from "./HeatMap";
import { useAuth } from "../../../../../authContext";

const API = "http://localhost:3000";

const Profile = () => {
  const navigate = useNavigate();
  const { userId: routeUserId } = useParams();
  const { setCurrentUser } = useAuth();

  const loggedInUserId = localStorage.getItem("userId");
  const userId = routeUserId || loggedInUserId;

  const isOwnProfile =
    !routeUserId || routeUserId === loggedInUserId;

  const [userDetails, setUserDetails] = useState({
    username: "",
    fullName: "",
    bio: "",
    avatar: "",
    location: "",
    website: "",
    repositories: [],
  });

  const [formData, setFormData] = useState({
    fullName: "",
    bio: "",
    avatar: "",
    location: "",
    website: "",
  });

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH PROFILE
  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      setError("");

      if (!userId) {
        setError("User not found. Please login again.");
        return;
      }

      const response = await axios.get(
        `${API}/profile/${userId}`
      );

      const user = response.data.user || response.data;

      setUserDetails(user);

      setFormData({
        fullName: user.fullName || "",
        bio: user.bio || "",
        avatar: user.avatar || "",
        location: user.location || "",
        website: user.website || "",
      });
    } catch (err) {
      console.error("Cannot fetch user details:", err);

      setError(
        err.response?.data?.message || "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPDATE PROFILE
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${API}/profile`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data.user;

      setUserDetails(updatedUser);

      setFormData({
        fullName: updatedUser.fullName || "",
        bio: updatedUser.bio || "",
        avatar: updatedUser.avatar || "",
        location: updatedUser.location || "",
        website: updatedUser.website || "",
      });

      setEditing(false);
      setSuccess("Profile updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");

    setCurrentUser(null);

    navigate("/auth");
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="profile-page-wrapper">
          <h2>Loading profile...</h2>
        </div>
      </>
    );
  }

  if (error && !userDetails.username) {
    return (
      <>
        <Navbar />
        <div className="profile-page-wrapper">
          <h2>{error}</h2>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <UnderlineNav aria-label="Profile">
        <UnderlineNav.Item
          aria-current="page"
          icon={BookIcon}
          sx={{
            backgroundColor: "transparent",
            color: "white",
            "&:hover": {
              textDecoration: "underline",
              color: "white",
            },
          }}
        >
          Overview
        </UnderlineNav.Item>

        <UnderlineNav.Item
          onClick={() => navigate("/")}
          icon={RepoIcon}
          sx={{
            backgroundColor: "transparent",
            color: "whitesmoke",
            "&:hover": {
              textDecoration: "underline",
              color: "white",
            },
          }}
        >
          Repositories
        </UnderlineNav.Item>
      </UnderlineNav>

      {isOwnProfile && (
        <button
          onClick={handleLogout}
          style={logoutStyle}
        >
          Logout
        </button>
      )}

      <div className="profile-page-wrapper">

        {/* PROFILE SECTION */}
        <div className="user-profile-section">

          <div style={avatarContainerStyle}>
            {userDetails.avatar ? (
              <img
                src={userDetails.avatar}
                alt="Profile"
                style={avatarStyle}
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div style={defaultAvatarStyle}>
                {(userDetails.username || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            )}
          </div>

          <div className="name">
            <h2>{userDetails.fullName || userDetails.username}</h2>
            <p style={{ color: "#8b949e" }}>
              @{userDetails.username}
            </p>
          </div>

          {userDetails.bio && (
            <p style={{ marginTop: "12px" }}>
              {userDetails.bio}
            </p>
          )}

          {userDetails.location && (
            <p style={detailStyle}>
              <span>📍</span> {userDetails.location}
            </p>
          )}

          {userDetails.website && (
            <p style={detailStyle}>
              <span>🔗</span>{" "}
              <a
                href={
                  userDetails.website.startsWith("http")
                    ? userDetails.website
                    : `https://${userDetails.website}`
                }
                target="_blank"
                rel="noreferrer"
                style={{ color: "#58a6ff" }}
              >
                {userDetails.website}
              </a>
            </p>
          )}

          <p style={detailStyle}>
            <RepoIcon size={16} />{" "}
            {userDetails.repositories?.length || 0} Repositories
          </p>

          {isOwnProfile && !editing && (
            <button
              onClick={() => {
                setEditing(true);
                setSuccess("");
                setError("");
              }}
              style={buttonStyle}
            >
              Edit Profile
            </button>
          )}

          {/* EDIT PROFILE FORM */}
          {editing && isOwnProfile && (
            <form
              onSubmit={handleUpdateProfile}
              style={editFormStyle}
            >
              <h3>Edit Profile</h3>

              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                style={inputStyle}
              />

              <label>Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell something about yourself"
                rows="3"
                style={inputStyle}
              />

              <label>Profile Image URL</label>
              <input
                type="url"
                name="avatar"
                value={formData.avatar}
                onChange={handleChange}
                placeholder="Enter image URL"
                style={inputStyle}
              />

              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter your location"
                style={inputStyle}
              />

              <label>Website</label>
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="Enter your website"
                style={inputStyle}
              />

              <button
                type="submit"
                disabled={saving}
                style={buttonStyle}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setError("");
                }}
                style={cancelButtonStyle}
              >
                Cancel
              </button>
            </form>
          )}

          {error && (
            <p style={{ color: "#f85149" }}>{error}</p>
          )}

          {success && (
            <p style={{ color: "#3fb950" }}>{success}</p>
          )}

        </div>

        {/* CONTRIBUTION HEATMAP */}
        <div className="heat-map-section">
          <HeatMapProfile />
        </div>

      </div>
    </>
  );
};

const logoutStyle = {
  position: "fixed",
  bottom: "50px",
  right: "50px",
  padding: "10px 18px",
  background: "#da3633",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

const avatarContainerStyle = {
  marginBottom: "20px",
};

const avatarStyle = {
  width: "180px",
  height: "180px",
  borderRadius: "50%",
  objectFit: "cover",
  border: "2px solid #30363d",
};

const defaultAvatarStyle = {
  width: "180px",
  height: "180px",
  borderRadius: "50%",
  background: "#30363d",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "65px",
};

const detailStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  color: "#8b949e",
  marginTop: "10px",
};

const editFormStyle = {
  marginTop: "25px",
  padding: "20px",
  background: "#161b22",
  border: "1px solid #30363d",
  borderRadius: "8px",
  textAlign: "left",
};

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "10px",
  margin: "8px 0 15px",
  background: "#0d1117",
  color: "white",
  border: "1px solid #30363d",
  borderRadius: "6px",
};

const buttonStyle = {
  padding: "10px 18px",
  background: "#238636",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  marginTop: "15px",
};

const cancelButtonStyle = {
  ...buttonStyle,
  background: "#30363d",
  marginLeft: "10px",
};

export default Profile;
