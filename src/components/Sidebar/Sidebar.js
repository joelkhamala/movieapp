import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import "./Sidebar.css";
import SearchInput from "../Button/SearchInput";
import { FaTimes, FaBars } from "react-icons/fa";
import logo from "../../assets/logo.png";

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [genres, setGenres] = useState([]);
  const [genresOpen, setGenresOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false); // Toggle Movie/TV dropdown
  const [selectedType, setSelectedType] = useState(null); // Initially null to hide genres
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  // Update selectedType based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path.includes('/movies')) {
      setSelectedType('movie');
    } else if (path.includes('/tv_shows')) {
      setSelectedType('tv');
    }
  }, [location]);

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
        console.error("Error fetching genres in useEffect:", error);
      }
    };

    fetchGenres();
  }, [selectedType]);

  // Handle type selection (Movie or TV)
  const handleTypeChange = (type) => {
    setSelectedType(type);
    setTypeOpen(false);
    
    // On mobile, keep the sidebar open and show genres
    if (window.innerWidth <= 768) {
      setGenresOpen(true);
      
      // Fetch and log available genres for the selected type
      const fetchAndLogGenres = async () => {
        try {
          const response = await fetch(
            `https://api.themoviedb.org/3/genre/${type}/list?api_key=${API_KEY}&language=en-US`
          );
          const data = await response.json();
        } catch (error) {
          console.error("Error fetching genres:", error);
        }
      };
      
      fetchAndLogGenres();
    } else {
      // On desktop, navigate to CategoriesPage with the appropriate category
      if (type === "movie") {
        navigate("/category/movie/popular", { replace: true });
      } else if (type === "tv") {
        navigate("/category/tv/popular", { replace: true });
      }
    }
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  // Handle dropdown toggle with auto-close for other dropdowns
  const handleDropdownToggle = (dropdownType) => {
    if (dropdownType === 'type') {
      setTypeOpen(!typeOpen);
      setGenresOpen(false);
    } else if (dropdownType === 'genres') {
      setGenresOpen(!genresOpen);
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if the click is inside the dropdown container ref
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        // Also check if the click target is one of the category buttons inside the type dropdown
        const isCategoryButtonClick = event.target.closest('.button-movie, .button-tv');

        // If clicking outside the main dropdown container AND not clicking a category button, close both
        if (!isCategoryButtonClick) {
          setTypeOpen(false);
          setGenresOpen(false);
        }
        // If clicking a category button, only close the type dropdown, keep genresOpen state as is (which handleTypeChange sets to true)
        else {
             setTypeOpen(false);
        }
      }
    };

    // Re-enable event listener, listening for 'click' instead of 'mousedown'
    document.addEventListener("click", handleClickOutside);
    return () => {
      // Re-enable cleanup, removing 'click' listener
      document.removeEventListener("click", handleClickOutside);
    };
  }, [genresOpen, typeOpen]); // Added genresOpen and typeOpen to dependency array

  // Handle genre selection
  const handleGenreClick = (genreId) => {
    setGenresOpen(false);
    closeSidebar();
    navigate(`/genre/${selectedType}/${genreId}`, { replace: true });
  };

  // Close dropdowns when clicking a link
  const handleLinkClick = () => {
    setTypeOpen(false);
    setGenresOpen(false);
    closeSidebar();
  };

  // Prevent sidebar from closing when clicking search
  const handleSearchClick = (e) => {
    e.stopPropagation();
  };

  // Handle search clear
  const handleSearchClear = (e) => {
    e.stopPropagation();
    // Find the search input within the same container
    const searchContainer = e.target.closest('.nav-search, .sidebar-search');
    if (searchContainer) {
      const searchInput = searchContainer.querySelector('.search-input');
      if (searchInput) {
        searchInput.value = '';
        // Trigger input event to update any listeners
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        
        // Clear search results by dispatching a custom event
        const clearEvent = new CustomEvent('clearSearchResults', { bubbles: true });
        searchInput.dispatchEvent(clearEvent);
      }
    }
  };

  // Function to render dropdowns using portal
  const renderDropdowns = () => {
    if (!typeOpen && !genresOpen) return null;

    return createPortal(
      <div className="dropdowns-portal">
        {typeOpen && (
          <ul className="dropdown-menu type-dropdown">
            <li>
              <button 
                className="button-movie" 
                onClick={(e) => {
                  handleTypeChange("movie");
                }}
              >
                Movies
              </button>
            </li>
            <li>
              <button 
                className="button-tv" 
                onClick={(e) => {
                  handleTypeChange("tv");
                }}
              >
                TV Shows
              </button>
            </li>
          </ul>
        )}
        {genresOpen && selectedType && (
          <ul className="dropdown-menu genres-dropdown">
            {genres.map((genre) => (
              <li key={genre.id}>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGenreClick(genre.id);
                  }}
                >
                  {genre.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>,
      document.body
    );
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button className="mobile-toggle" onClick={toggleSidebar}>
        <FaBars />
      </button>

      {/* Mobile Sidebar */}
      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        {isOpen && <div className="sidebar-backdrop" onClick={closeSidebar} />}
        <div className="sidebar-header">
          <img src={logo} alt="TunaWatch Logo" className="sidebar-logo" />
          <button className="sidebar-close" onClick={closeSidebar}>
            <FaTimes />
          </button>
        </div>

        <div className="sidebar-search" onClick={handleSearchClick}>
          <div>
            <SearchInput onCloseSidebar={closeSidebar} />
          </div>
        </div>

        <nav className="sidebar-nav" ref={dropdownRef}>
          <ul>
            <li>
              <Link to="/" onClick={closeSidebar}>
                Home
              </Link>
            </li>

            {/* Movie/TV Dropdown */}
            <li className="dropdown">
              <button 
                className="dropdown-toggle" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleDropdownToggle('type');
                }}
                aria-expanded={typeOpen}
              >
                <span>
                  {selectedType ? (selectedType === "movie" ? "Movies" : "TV Shows") : "Select Category"}
                </span>
                <span className={`dropdown-chevron ${typeOpen ? "open" : ""}`}>▼</span>
              </button>
              <ul className={`dropdown-menu ${typeOpen ? "open" : ""}`}>
                <li>
                  <button 
                    className="button-movie" 
                    onClick={(e) => {
                      handleTypeChange("movie");
                    }}
                  >
                    Movies
                  </button>
                </li>
                <li>
                  <button 
                    className="button-tv" 
                    onClick={(e) => {
                      handleTypeChange("tv");
                    }}
                  >
                    TV Shows
                  </button>
                </li>
              </ul>
            </li>

            {/* Genres Dropdown */}
            {selectedType && (
              <li className="dropdown">
                <button 
                  className="dropdown-toggle" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDropdownToggle('genres');
                  }}
                  aria-expanded={genresOpen}
                >
                  <span>
                    Genres
                  </span>
                  <span className={`dropdown-chevron ${genresOpen ? "open" : ""}`}>▼</span>
                </button>
                <ul className={`dropdown-menu ${genresOpen ? "open" : ""}`}>
                  {genres.map((genre) => (
                    <li key={genre.id}>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGenreClick(genre.id);
                        }}
                      >
                        {genre.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            )}

            <li>
              <Link to="/actors" onClick={closeSidebar}>
                Actors
              </Link>
            </li>
            <li>
              <Link to="/favorites" onClick={closeSidebar}>
                Favorites
              </Link>
            </li>
            <li>
              <Link to="/watchlist" onClick={closeSidebar}>
                Watchlist
              </Link>
            </li>
            <li>
              <Link to="/about" onClick={closeSidebar}>
                About
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* Desktop Navigation Bar */}
      <nav className="desktop-nav" ref={dropdownRef}>
        <div className="nav-container">
          <div className="nav-left">
            <Link to="/" className="nav-logo">
              <img src={logo} alt="TunaWatch Logo" className="nav-logo-img" />
            </Link>
            <Link to="/" className="nav-link">
              Home
            </Link>

            {/* Movie/TV Dropdown */}
            <div className="dropdown">
              <button 
                className="dropdown-toggle" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleDropdownToggle('type');
                }}
                aria-expanded={typeOpen}
              >
                <span>
                  {selectedType ? (selectedType === "movie" ? "Movies" : "TV Shows") : "Select Category"}
                </span>
                <span className={`dropdown-chevron ${typeOpen ? "open" : ""}`}>▼</span>
              </button>
              <ul className={`dropdown-menu ${typeOpen ? "open" : ""}`}>
                <li>
                  <button 
                    className="button-movie" 
                    onClick={(e) => {
                      handleTypeChange("movie");
                    }}
                  >
                    Movies
                  </button>
                </li>
                <li>
                  <button 
                    className="button-tv" 
                    onClick={(e) => {
                      handleTypeChange("tv");
                    }}
                  >
                    TV Shows
                  </button>
                </li>
              </ul>
            </div>

            {/* Genres Dropdown */}
            {selectedType && (
              <div className="dropdown">
                <button 
                  className="dropdown-toggle" 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDropdownToggle('genres');
                  }}
                  aria-expanded={genresOpen}
                >
                  <span>
                    Genres
                  </span>
                  <span className={`dropdown-chevron ${genresOpen ? "open" : ""}`}>▼</span>
                </button>
                <ul className={`dropdown-menu ${genresOpen ? "open" : ""}`}>
                  {genres.map((genre) => (
                    <li key={genre.id}>
                      <Link to={`/genre/${selectedType}/${genre.id}`} onClick={handleLinkClick}>
                        {genre.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="nav-right">
            <Link to="/actors" className="nav-link">
              Actors
            </Link>
            <Link to="/favorites" className="nav-link">
              Favorites
            </Link>
            <Link to="/watchlist" className="nav-link">
              Watchlist
            </Link>
            <Link to="/about" className="nav-link">
              About
            </Link>
            <div className="nav-search">
              <div>
                <SearchInput />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {renderDropdowns()}
    </>
  );
};

export default Sidebar;