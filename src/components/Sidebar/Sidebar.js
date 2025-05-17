import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./Sidebar.css";
import SearchInput from "../Button/SearchInput";

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key

const Sidebar = ({ isOpen, onClose }) => {
  const [genres, setGenres] = useState([]);
  const [genresOpen, setGenresOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false); // Toggle Movie/TV dropdown
  const [selectedType, setSelectedType] = useState(null); // Initially null to hide genres
  const [inlineMenuVisible, setInlineMenuVisible] = useState(true); // State to manage inline menu visibility
  const dropdownRef = useRef(null);

  // Fetch genres based on the selected type (movie or tv)
  useEffect(() => {
    if (!selectedType) return; // Don't fetch until a type is selected

    const fetchGenres = async () => {
      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/genre/${selectedType}/list?api_key=${API_KEY}&language=en-US`
        );
        const data = await response.json();
        setGenres(data.genres);
      } catch (error) {
        console.error("Error fetching genres:", error);
      }
    };

    fetchGenres();
  }, [selectedType]);

  // Handle type selection (Movie or TV)
  const handleTypeChange = (type) => {
    setSelectedType(type);
    setTypeOpen(false); // Close dropdown after selection
    setGenresOpen(true); // Auto-open genres dropdown after selecting a type
  };

  // Close sidebar and hide inline menu when a link is clicked
  const handleNavClick = () => {
    onClose();
    setTypeOpen(false);
    setGenresOpen(false); // Close all dropdowns
    setInlineMenuVisible(false); // Hide the inline menu
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setTypeOpen(false);
        setGenresOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <>
      {/* Sidebar for small screens */}
      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        <button className="sidebar-close" onClick={onClose}>
          ×
        </button>
        <nav className="sidebar-nav" ref={dropdownRef}>
          <ul>
            <li><Link to="/" onClick={handleNavClick}>Home</Link></li>
            {/* <li><Link to="/movies" onClick={handleNavClick}>Movies</Link></li>
            <li><Link to="/series" onClick={handleNavClick}>Series</Link></li> */}
            <li><Link to="/tv_shows" onClick={handleNavClick}>TV Shows</Link></li>

            {/* Movie/TV Dropdown */}
            <li className="dropdown">
              <button className="dropdown-toggle" onClick={() => setTypeOpen(!typeOpen)}>
                {selectedType ? (selectedType === "movie" ? "Movies" : "TV Shows") : "Select Category"} ▼
              </button>
              {typeOpen && (
                <ul className="dropdown-menu">
                  <li><button onClick={() => handleTypeChange("movie")}>Movies</button></li>
                  <li><button onClick={() => handleTypeChange("tv")}>TV Shows</button></li>
                </ul>
              )}
            </li>

            {/* Genres Dropdown (Hidden until type is selected) */}
            {selectedType && (
              <li className="dropdown">
                <button className="dropdown-toggle" onClick={() => setGenresOpen(!genresOpen)}>
                  Genres ▼
                </button>
                {genresOpen && (
                  <ul className="dropdown-menu">
                    {genres.map((genre) => (
                      <li key={genre.id}>
                        <Link to={`/genre/${selectedType}/${genre.id}`} onClick={handleNavClick}>
                          {genre.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )}

            <li><Link to="/actors" onClick={handleNavClick}>Actors</Link></li>
            <li><Link to="/favorites" onClick={handleNavClick}>Favorites</Link></li>
            <li><Link to="/watchlist" onClick={handleNavClick}>Watchlist</Link></li>
            <li><Link to="/about" onClick={handleNavClick}>About</Link></li>
            <li><SearchInput /></li>
          </ul>
        </nav>
      </div>

      {/* Inline menu for large screens (Controlled by inlineMenuVisible state) */}
      {inlineMenuVisible && (
        <div className="inline-menu">
          <nav className="sidebar-nav" ref={dropdownRef}>
            <ul>
              <li><Link to="/" onClick={handleNavClick}>Home</Link></li>
              {/* <li><Link to="/movies" onClick={handleNavClick}>Movies</Link></li>
              <li><Link to="/series" onClick={handleNavClick}>Series</Link></li> */}
              <li><Link to="/tv_shows" onClick={handleNavClick}>TV Shows</Link></li>

              {/* Movie/TV Dropdown */}
              <li className="dropdown">
                <button className="dropdown-toggle" onClick={() => setTypeOpen(!typeOpen)}>
                  {selectedType ? (selectedType === "movie" ? "Movies" : "TV Shows") : "Select Category"} ▼
                </button>
                {typeOpen && (
                  <ul className="dropdown-menu">
                    <li>
                        <button className="button-movie" onClick={() => handleTypeChange("movie")}>
                            Movies
                        </button>
                    </li>
                    <li>
                        <button className="button-tv" onClick={() => handleTypeChange("tv")}>
                            TV Shows
                        </button>
                    </li>
                  </ul>
                )}
              </li>

              {/* Genres Dropdown (Hidden until type is selected) */}
              {selectedType && (
                <li className="dropdown">
                  <button className="dropdown-toggle" onClick={() => setGenresOpen(!genresOpen)}>
                    Genres ▼
                  </button>
                  {genresOpen && (
                    <ul className="dropdown-menu">
                      {genres.map((genre) => (
                        <li key={genre.id}>
                          <Link to={`/genre/${selectedType}/${genre.id}`} onClick={handleNavClick}>
                            {genre.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )}

              <li><Link to="/actors" onClick={handleNavClick}>Actors</Link></li>
              <li><Link to="/favorites" onClick={handleNavClick}>Favorites</Link></li>
              <li><Link to="/watchlist" onClick={handleNavClick}>Watchlist</Link></li>
              <li><Link to="/about" onClick={handleNavClick}>About</Link></li>
              <li><SearchInput /></li>
            </ul>
          </nav>
        </div>
      )}
    </>
  );
};

export default Sidebar;