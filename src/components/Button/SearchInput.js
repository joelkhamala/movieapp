import { useState, useEffect, useRef } from "react";
import { FaTimes } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import './LoadMoreButton.css';

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key

const SearchInput = ({ onCloseSidebar }) => {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (search.length < 2) {
      setResults([]);
      return;
    }

    const fetchMovies = async () => {
      try {
        const response = await fetch(
          `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=${search}`
        );
        const data = await response.json();
        setResults(data.results || []);
      } catch (error) {
        console.error("Error fetching movies:", error);
      }
    };

    const debounce = setTimeout(() => {
      fetchMovies();
    }, 300);

    return () => clearTimeout(debounce);
  }, [search]);

  // Handle clear search results event
  useEffect(() => {
    const handleClearResults = () => {
      setResults([]);
      setSearch("");
    };

    const input = inputRef.current;
    if (input) {
      input.addEventListener('clearSearchResults', handleClearResults);
    }

    return () => {
      if (input) {
        input.removeEventListener('clearSearchResults', handleClearResults);
      }
    };
  }, []);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setResults([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSearch("");
    setResults([]);
    if (inputRef.current) {
      inputRef.current.focus();
      // Dispatch clear event
      const clearEvent = new CustomEvent('clearSearchResults', { bubbles: true });
      inputRef.current.dispatchEvent(clearEvent);
    }
  };

  const handleMovieClick = (movieId) => {
    setResults([]);
    // Get the current search term before clearing the search state
    const currentSearchTerm = search;
    setSearch("");
    
    navigate(`/details/movie/${movieId}`, { state: { searchTerm: currentSearchTerm } }); // Pass search term in state
    
    // Close sidebar on small screens
    if (window.innerWidth <= 768) {
      onCloseSidebar();
    }
  };

  return (
    <div className="search-container" ref={containerRef}>
      <input
        ref={inputRef}
        type="text"
        name="text"
        className="search-input"
        placeholder="Type to search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {search && (
        <button 
          type="button"
          className="search-clear" 
          onClick={handleClear}
          aria-label="Clear search"
        >
          <FaTimes />
        </button>
      )}
      {results.length > 0 && (
        <div className="search-results-container">
          <table className="search-results-table">
            <tbody>
              {results.slice(0, 5).map((movie) => (
                <tr 
                  key={movie.id} 
                  className="search-result-row"
                  onClick={() => handleMovieClick(movie.id)}
                >
                  <td className="search-result-cell">
                    <div className="search-result-content">
                      <img 
                        src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} 
                        alt={movie.title} 
                        className="search-result-image" 
                      />
                      <div className="search-result-details">
                        <h3 className="search-result-title">{movie.title}</h3>
                        <p className="search-result-date">{movie.release_date || "N/A"}</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SearchInput;