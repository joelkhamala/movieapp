import React from "react";
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import "./DetailedCarouselCard.css"; // Revert to the original CSS file import
import { useState } from 'react'; // Import useState

const DetailedCarouselCard = ({ item, type }) => { // Accept type prop
  const navigate = useNavigate(); // Initialize useNavigate
  const [showButtonOverlay, setShowButtonOverlay] = useState(false); // State to control button overlay visibility

  // Ensure item and its properties exist before accessing
  if (!item) return null;

  // Extract data from the item prop
  const { 
    title, 
    name, 
    poster_path, 
    vote_average, 
    overview, 
    id // Get the item id
  } = item;

  const itemTitle = title || name; // Use title for movies, name for TV shows
  const posterUrl = poster_path 
    ? `https://image.tmdb.org/t/p/w780${poster_path}` 
    : ''; // Provide a fallback or handle missing poster

  const handleViewDetailsClick = () => {
    console.log('Button clicked!', { id, type }); // Debug log
    if (id && type) {
      console.log('Navigating to:', `/details/${type}/${id}`); // Debug log
      navigate(`/details/${type}/${id}`);
    } else {
      console.log('Missing id or type:', { id, type }); // Debug log
    }
  };

  return (
    <div 
      className="detailed-carousel-card"
      onClick={() => setShowButtonOverlay(!showButtonOverlay)} // Toggle overlay visibility on card click
    >
      {/* Overlay div - appears on top of card content on small screens */}
      <div className={`button-overlay ${showButtonOverlay ? 'show-overlay' : ''}`}></div>

      <div className="card-poster">
        {posterUrl ? (
           <img src={posterUrl} alt={itemTitle} />
        ) : (
           <div className="no-poster">No Poster Available</div>
        )}
      </div>
      <div className="card-details">
        <h2>{itemTitle}</h2>
        <div className="card-meta">
          {/* Display Rating */}
          {vote_average !== undefined && (
            <span className="card-rating">⭐️ {vote_average.toFixed(1)}</span>
          )}
          {/* Placeholder for Genre and Runtime - will need to add fetching/processing for these if not in item */}
          {/* <span className="card-genre">Drama</span> */}
          {/* <span className="card-runtime">2h 45m</span> */}
        </div>
        <p className="card-description">{overview || "No description available."}</p>

        {/* Replace streaming providers with a button */}
        <div className="card-actions">
          <button 
            className={`details-button ${showButtonOverlay ? 'show-overlay-button' : ''}`} // Conditionally add class for overlay styles
            onClick={handleViewDetailsClick}
            style={{ cursor: 'pointer' }} // Ensure cursor shows it's clickable
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetailedCarouselCard; 