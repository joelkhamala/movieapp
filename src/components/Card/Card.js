import React from "react";
import "./Card.css";

const Card = ({ image, title, description, onClick }) => {
  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Scroll to top smoothly
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    // Call the original onClick handler
    onClick();
  };

  return (
    <div className="card" onClick={handleClick}>
      <div className="card-image">
        <img src={image} alt={title} loading="lazy" />
      </div>
      <div className="card-content">
        <h3>{title}</h3>
        <p>{description}</p>
        <button className="view-details" onClick={handleClick}>
          View Details
        </button>
      </div>
    </div>
  );
};

export default Card;
