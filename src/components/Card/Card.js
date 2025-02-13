import React from "react";
import "./Card.css";

const Card = ({ image, title, description, streamingLink }) => {
  return (
    <div className="card-wrapper">
      <div className="card" style={{ backgroundImage: `url(${image})` }}>
        <div className="overlay">
          <h3 className="title">{title}</h3>
          <p className="description">{description}</p>
          {streamingLink ? (
            <a href={streamingLink} target="_blank" rel="noopener noreferrer" className="watch-now">
              🎬 Watch Now
            </a>
          ) : (
            <p className="no-stream">Link Coming Soon</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Card;
