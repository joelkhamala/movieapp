import { useState, useEffect } from "react";
import './LoadMoreButton.css';

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key

const SearchInput = () => {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);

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

  return (
    <div className="search-container">
      <input
        type="text"
        name="text"
        className="search-input"
        placeholder="Type to search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="search-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="ionicon"
          viewBox="0 0 512 512"
        >
          <title>Search</title>
          <path
            d="M221.09 64a157.09 157.09 0 10157.09 157.09A157.1 157.1 0 00221.09 64z"
            fill="none"
            stroke="currentColor"
            strokeMiterlimit="10"
            strokeWidth="32"
          ></path>
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeMiterlimit="10"
            strokeWidth="32"
            d="M338.29 338.29L448 448"
          ></path>
        </svg>
      </div>
      {results.length > 0 && (
        <table className="search-results-table">
          <tbody>
            {results.slice(0, 5).map((movie) => (
              <tr key={movie.id} className="search-result-row">
                <td className="search-result-cell">
                  <div className="search-result-content">
                    <img 
                      src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} 
                      alt={movie.title} 
                      className="search-result-image" 
                    />
                    <div>
                      <h3 className="search-result-title">{movie.title}</h3>
                      <p className="search-result-date">{movie.release_date || "N/A"}</p>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default SearchInput;