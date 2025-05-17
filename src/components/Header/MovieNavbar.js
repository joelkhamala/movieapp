import { useState } from "react";
import { Search, Menu, X } from "lucide-react";
import { motion } from "framer-motion";
import './MovieNavbar.css';

const API_KEY = "474ec788cd07b304857c757670a8f61d";
const API_URL = "https://api.themoviedb.org/3/search/movie";

export default function MovieNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [movies, setMovies] = useState([]);

  const toggleMenu = () => setIsOpen(!isOpen);

  const searchMovies = async () => {
    if (!searchQuery) return;
    try {
      const res = await fetch(`${API_URL}?api_key=${API_KEY}&query=${searchQuery}`);
      const data = await res.json();
      setMovies(data.results || []);
    } catch (error) {
      console.error("Error fetching movies:", error);
    }
  };

  return (
    <div className="relative w-full">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-gray-900 text-white p-4 md:px-8">
        <h1 className="text-xl font-bold">Movie Finder</h1>
        <div className="hidden md:flex space-x-4">
          <input
            type="text"
            placeholder="Search movies..."
            className="px-3 py-1 rounded bg-gray-800 text-white focus:outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button onClick={searchMovies} className="bg-blue-600 px-3 py-1 rounded flex items-center">
            <Search size={18} />
          </button>
        </div>
        <button className="md:hidden" onClick={toggleMenu}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Sidebar for small screens */}
      {isOpen && (
        <motion.div
          initial={{ x: -250 }}
          animate={{ x: 0 }}
          exit={{ x: -250 }}
          className="absolute top-0 left-0 h-screen w-64 bg-gray-800 text-white p-5"
        >
          <button className="mb-4" onClick={toggleMenu}>
            <X size={24} />
          </button>
          <input
            type="text"
            placeholder="Search movies..."
            className="w-full px-3 py-2 rounded bg-gray-700 focus:outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button onClick={searchMovies} className="w-full bg-blue-600 mt-3 px-3 py-2 rounded">
            Search
          </button>
        </motion.div>
      )}

      {/* Search Results */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 p-4">
        {movies.map((movie) => (
          <div key={movie.id} className="bg-gray-800 text-white rounded-lg p-2">
            <img
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={movie.title}
              className="rounded w-full"
            />
            <h3 className="text-sm mt-2 font-semibold">{movie.title}</h3>
            <p className="text-xs text-gray-400">{movie.release_date}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
