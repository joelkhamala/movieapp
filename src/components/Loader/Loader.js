import React from "react";
import "./Loader.css"; // Import the styles

const Loader = () => {
  return (
    <div className="loader-wrapper">
      <div className="loader-card">
        <div className="loader-animation" />
        <div className="loader-title" />
        <div className="loader-description" />
      </div>
    </div>
  );
};

export default Loader;
