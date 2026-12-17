
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../../Navbar";
import "./dashboard.css";

const Dashboard = () => {
  const [repositories, setRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [username, setUsername] = useState("Developer");
  const [loading, setLoading] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    const fetchData = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const [repoResponse, userResponse] = await Promise.all([
  fetch(`https://github-full-stack-clone.onrender.com/repo/user/${userId}`),
  axios.get(`https://github-full-stack-clone.onrender.com/userProfile/${userId}`)
]);
        if (repoResponse.ok) {
          const data = await repoResponse.json();

          const repos = Array.isArray(data.repositories)
            ? data.repositories
            : Array.isArray(data)
              ? data
              : [];

          setRepositories(repos);
        }

        setUsername(
          userResponse.data.user?.username || "Developer"
        );

      } catch (err) {
        console.error("Dashboard fetching error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [location.key]);

  const filteredRepositories = repositories.filter((repo) =>
    repo.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const greeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="github-app">

      {/* TOP NAVBAR */}
      <Navbar />

      <div className="github-dashboard">

        {/* LEFT SIDEBAR */}
        <aside className="dashboard-sidebar">

          <div className="sidebar-menu">

            <div className="sidebar-active">
              <span className="menu-icon">⌂</span>
              Home
              <span className="sidebar-pin">📌</span>
            </div>

            <div className="sidebar-menu-item">
              <span className="menu-icon">◎</span>
              Feed
            </div>

          </div>

          <div className="sidebar-divider"></div>

          <div className="sidebar-repositories">

            <div className="sidebar-title">
              <span>Top repositories</span>
              <span className="sidebar-search-icon">⌕</span>
            </div>

            {loading ? (
              <p className="sidebar-empty">Loading repositories...</p>
            ) : repositories.length > 0 ? (

              repositories.slice(0, 10).map((repo) => (
                <div className="sidebar-repo" key={repo._id}>
                  <span className="repo-avatar">◉</span>
                  <span className="sidebar-repo-name">
                    {repo.name}
                  </span>
                </div>
              ))

            ) : (
              <p className="sidebar-empty">
                No repositories yet.
              </p>
            )}

            {repositories.length > 10 && (
              <p className="show-more">Show more</p>
            )}

          </div>

        </aside>


        {/* MAIN DASHBOARD */}
        <main className="dashboard-main">

          {/* WELCOME HEADING */}
          <div className="welcome-row">

            <h2 className="welcome-heading">
              <span className="welcome-icon">♙</span>
              {greeting()}, {username}!
            </h2>

            <span className="preview-label">
              Preview
            </span>

          </div>


          {/* SEARCH / COMPOSER */}
          <div className="dashboard-composer">

            <div className="composer-input-area">
              <input
                type="text"
                placeholder="Find your repositories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="composer-footer">

              <div className="composer-tools">
                <span>＋</span>
                <span>Repositories</span>
                <span className="composer-dropdown">⌄</span>
                <span className="composer-mode">
                  Development
                </span>
              </div>

              <span className="composer-shortcut">
                ⌕
              </span>

            </div>

          </div>


          {/* INFORMATION BANNER */}
          <div className="dashboard-info-banner">

            <div className="banner-content">
              <span className="banner-tag">NEW</span>

              <h3>Your GitHub Workspace</h3>

              <p>
                Manage your repositories, explore projects
                and track your development activities.
              </p>
            </div>

            <div className="banner-decoration">
              <span>⌘</span>
              <span>◈</span>
              <span>⌁</span>
            </div>

          </div>


          {/* PULL REQUESTS */}
          <section className="dashboard-section">

            <div className="section-heading">
              <h3>Pull requests</h3>
              <span>View all →</span>
            </div>

            <div className="dashboard-empty">
              <span className="empty-icon">⑂</span>
              <p>
                No pull requests found, try a different filter.
              </p>
            </div>

          </section>


          {/* ISSUES */}
          <section className="dashboard-section">

            <div className="section-heading">
              <h3>Issues</h3>
              <span>View all →</span>
            </div>

            <div className="dashboard-empty">
              <span className="empty-icon">◎</span>
              <p>
                No issues found, try a different filter.
              </p>
            </div>

          </section>


          {/* YOUR REPOSITORIES */}
          <section className="dashboard-section repositories-section">

            <div className="section-heading">
              <h3>Your repositories</h3>

              <span>
                {repositories.length} repositories
              </span>
            </div>

            {loading ? (

              <div className="dashboard-empty">
                Loading repositories...
              </div>

            ) : filteredRepositories.length > 0 ? (

              <div className="repository-grid">

                {filteredRepositories.map((repo) => (

                  <div
                    className="dashboard-repo-card"
                    key={repo._id}
                    onClick={() => navigate(`/repo/${repo._id}`)}
                    style={{ cursor: "pointer" }}
                  >

                    <div className="repo-card-heading">
                      <span className="repo-card-icon">◉</span>
                      <h4>{repo.name}</h4>
                      <span className="repo-public">Public</span>
                    </div>

                    <p>
                      {repo.description ||
                        "No description available"}
                    </p>

                    <div className="repo-card-footer">
                      <span>
                        <i className="language-dot"></i>
                        Repository
                      </span>
                      <span>◉ GitHub</span>
                    </div>

                  </div>

                ))}

              </div>

            ) : (

              <div className="dashboard-empty">
                {searchQuery
                  ? "No repositories match your search."
                  : "You don't have any repositories yet."}
              </div>

            )}

          </section>

        </main>


        {/* RIGHT SIDEBAR */}
        <aside className="dashboard-right">

          <div className="changelog-card">

            <h3>Latest from our changelog</h3>

            <div className="changelog-timeline">

              <div className="changelog-item">
                <span className="timeline-dot"></span>
                <small>Recently</small>
                <p>
                  Repository management and dashboard updates
                </p>
              </div>

              <div className="changelog-item">
                <span className="timeline-dot"></span>
                <small>Development</small>
                <p>
                  Explore your repositories and projects
                </p>
              </div>

              <div className="changelog-item">
                <span className="timeline-dot"></span>
                <small>Updates</small>
                <p>
                  GitHub Clone interface improvements
                </p>
              </div>

              <div className="changelog-item">
                <span className="timeline-dot"></span>
                <small>Latest features</small>
                <p>
                  New repository management features
                </p>
              </div>

            </div>

            <div className="changelog-footer">
              Explore updates →
            </div>

          </div>

        </aside>

      </div>


      {/* FOOTER */}
      <footer className="dashboard-footer">
        <span>© 2026 GitHub Clone</span>
        <span>Terms</span>
        <span>Privacy</span>
        <span>Security</span>
        <span>Contact</span>
      </footer>

    </div>
  );
};

export default Dashboard;
