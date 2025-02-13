import React from "react";
import "./LoadMoreButton.css"; // Import CSS file

const LoadMoreButton = ({ onClick, loading, hasMore }) => {
  if (!hasMore) return null; // Don't show if there's nothing to load

  return (
    <div className="button-container">
      <button
        onClick={onClick}
        disabled={loading}
        className={`load-more-button ${loading ? "loading" : ""}`}
      >
        {loading ? "Loading..." : "Load More"}
      </button>
    </div>
  );
};

export default LoadMoreButton;