import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const RepositoryDetails = () => {
  const { id } = useParams();

  const [repository, setRepository] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRepository = async () => {
      try {
       const response = await fetch(
  `https://github-full-stack-clone.onrender.com/repo/${id}`
);
        const data = await response.json();

        if (response.ok) {
          setRepository(
            Array.isArray(data) ? data[0] : data.repository || data
          );
        }
      } catch (error) {
        console.error("Repository fetching error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRepository();
  }, [id]);

  if (loading) return <h2>Loading repository...</h2>;

  if (!repository) return <h2>Repository not found!</h2>;

  return (
    <div style={{ padding: "30px", color: "white" }}>
      <h1>{repository.name}</h1>

      <p>
        {repository.description || "No description available"}
      </p>

      <hr />

      <h3>Repository Details</h3>

      <p>Repository ID: {repository._id}</p>

      <p>
        Visibility: {repository.visibility ? "Public" : "Private"}
      </p>
    </div>
  );
};

export default RepositoryDetails;