import { useState, useEffect } from "react";
import { Search, Menu, X, ChevronDown, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import './MovieNavbar.css';

const API_KEY = "474ec788cd07b304857c757670a8f61d";
const API_URL = "https://api.themoviedb.org/3/search/movie";
const GENRES_URL = "https://api.themoviedb.org/3/genre/movie/list";

export default function MovieNavbar({ onSearchResults, onGenreSelect }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [genres, setGenres] = useState([]);
  const [isGenresOpen, setIsGenresOpen] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState(null);

  useEffect(() => {
    // Fetch genres when component mounts
    const fetchGenres = async () => {
      try {
        const res = await fetch(`${GENRES_URL}?api_key=${API_KEY}`);
        const data = await res.json();
        setGenres(data.genres || []);
      } catch (error) {
        console.error("Error fetching genres:", error);
      }
    };
    
    fetchGenres();
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleGenres = () => setIsGenresOpen(!isGenresOpen);

  const searchMovies = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    try {
      const res = await fetch(`${API_URL}?api_key=${API_KEY}&query=${searchQuery}`);
      const data = await res.json();
      onSearchResults(data.results || []);
    } catch (error) {
      console.error("Error fetching movies:", error);
    }
  };

  const handleGenreSelect = (genre) => {
    setSelectedGenre(genre);
    setIsGenresOpen(false);
    onGenreSelect(genre.id);
  };

  return (
    <div className="relative w-full bg-gradient-to-b from-gray-900 to-transparent">
      {/* Main Navbar */}
      <nav className="flex items-center justify-between p-4 md:px-8 max-w-7xl mx-auto">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <Star className="text-yellow-400" size={24} />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-red-500 bg-clip-text text-transparent">
            CineVerse
          </h1>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          {/* Genres Dropdown */}
          <div className="relative">
            <button 
              onClick={toggleGenres}
              className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
            >
              <span>{selectedGenre ? selectedGenre.name : "Browse Genres"}</span>
              <ChevronDown size={16} className={`transition-transform ${isGenresOpen ? 'rotate-180' : ''}`} />
            </button>
            
            <AnimatePresence>
              {isGenresOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-xl z-50 py-2"
                >
                  {genres.map((genre) => (
                    <button
                      key={genre.id}
                      onClick={() => handleGenreSelect(genre)}
                      className={`w-full text-left px-4 py-2 hover:bg-gray-700 ${
                        selectedGenre?.id === genre.id ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                    >
                      {genre.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Search Bar */}
          <form onSubmit={searchMovies} className="relative">
            <input
              type="text"
              placeholder="Search movies..."
              className={`px-4 py-2 rounded-full bg-gray-800 text-white focus:outline-none transition-all duration-300 ${
                isSearchFocused ? 'w-64 pr-10' : 'w-48'
              }`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            <button 
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <Search size={18} />
            </button>
          </form>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden p-2 rounded-full hover:bg-gray-800 transition-colors"
          onClick={toggleMenu}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-screen w-3/4 bg-gray-900 text-white z-50 shadow-2xl"
          >
            <div className="p-4">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center space-x-2">
                  <Star className="text-yellow-400" size={24} />
                  <h1 className="text-xl font-bold">CineVerse</h1>
                </div>
                <button onClick={toggleMenu}>
                  <X size={24} />
                </button>
              </div>

              {/* Mobile Search */}
              <form onSubmit={searchMovies} className="mb-6">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search movies..."
                    className="w-full px-4 py-2 rounded-full bg-gray-800 text-white focus:outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button 
                    type="submit"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    <Search size={18} />
                  </button>
                </div>
              </form>

              {/* Mobile Genres */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-yellow-400">Genres</h3>
                <div className="grid grid-cols-2 gap-2">
                  {genres.slice(0, 10).map((genre) => (
                    <button
                      key={genre.id}
                      onClick={() => {
                        handleGenreSelect(genre);
                        toggleMenu();
                      }}
                      className={`px-3 py-2 rounded-lg text-sm ${
                        selectedGenre?.id === genre.id 
                          ? 'bg-yellow-500 text-gray-900' 
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {genre.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}