import React, { useEffect, useState, useRef } from "react";
import Card from "./Card";
import Loader from "../Loader/Loader";
import "./Card.css";
import { useNavigate, useLocation } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key
const BASE_URL = "https://api.themoviedb.org/3"; // Base API URL

const MoviesCard = ({ category, subcategory = null, type, searchTerm = null }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef(null); // Ref for intersection observer
  const navigate = useNavigate();
  const location = useLocation();

  // Get movie genres from URL if we're on a movie details page
  const getMovieGenres = async (movieId) => {
    try {
      const response = await fetch(`${BASE_URL}/${type}/${movieId}?api_key=${API_KEY}`);
      const data = await response.json();
      return data.genres?.map(genre => genre.id) || [];
    } catch (error) {
      console.error("Error fetching movie genres:", error);
      return [];
    }
  };

  // Generate API URL based on category or search term
  const getCategoryUrl = async () => {
    let url;
    let params = new URLSearchParams({
      api_key: API_KEY,
      language: "en-US",
      page: page,
    });

    // If a search term is provided, use the search endpoint
    if (searchTerm) {
      url = `${BASE_URL}/search/${type}`;
      params.append("query", searchTerm);
      return `${url}?${params.toString()}`;
    }

    // Original category logic (for similar, genre, popular, etc.)
    const movieIdMatch = location.pathname.match(/\/details\/(?:movie|tv)\/(\d+)/);
    if (movieIdMatch) {
      const movieId = movieIdMatch[1];
      const genres = await getMovieGenres(movieId);
      
      // If we have genres and no search term, use them to find similar movies
      if (genres.length > 0 && !searchTerm) {
        url = `${BASE_URL}/discover/${type}`;
        params.append("with_genres", genres.join(','));
        // Sort by popularity to get the most relevant movies
        params.append("sort_by", "popularity.desc");
        return `${url}?${params.toString()}`;
      }
    }

    // Fallback to original category logic
    switch (category) {
      case "popular":
      case "top_rated":
      case "upcoming":
      case "now_playing":
        url = `${BASE_URL}/${type}/${category}`;
        break;

      case "genre":
        if (!subcategory) return null;
        url = `${BASE_URL}/discover/${type}`;
        params.append("with_genres", subcategory);
        break;

      default:
        url = `${BASE_URL}/${type}/popular`;
    }

    return `${url}?${params.toString()}`;
  };

  // Shuffle array with popular movies prioritized
  const shuffleMovies = (movieList) => {
    if (!movieList || movieList.length === 0) return [];
    
    // Create a copy of the array
    const shuffled = [...movieList];
    
    // Sort by popularity first
    shuffled.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    
    // Take the top 20% most popular movies
    const popularCount = Math.max(1, Math.ceil(shuffled.length * 0.2));
    const popularMovies = shuffled.slice(0, popularCount);
    const remainingMovies = shuffled.slice(popularCount);
    
    // Shuffle the remaining movies using Fisher-Yates algorithm
    for (let i = remainingMovies.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remainingMovies[i], remainingMovies[j]] = [remainingMovies[j], remainingMovies[i]];
    }
    
    // Combine popular movies with shuffled remaining movies
    return [...popularMovies, ...remainingMovies];
  };

  // Fetch movies
  useEffect(() => {
    const fetchMovies = async () => {
      const url = await getCategoryUrl();
      if (!url) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`);
        }
        const data = await response.json();

        if (!data.results || data.results.length === 0) {
          setHasMore(false);
          return;
        }

        // Shuffle the movies with popular ones prioritized
        const shuffledMovies = shuffleMovies(data.results);

        // Append new movies to the list
        setMovies((prevMovies) => {
          if (page === 1) {
            return shuffledMovies;
          }
          // Shuffle the combined list when adding new movies
          return shuffleMovies([...prevMovies, ...shuffledMovies]);
        });
        
        setHasMore(data.results.length === 20);
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [category, subcategory, type, page, location.pathname, searchTerm]);

  // Reset movies and page when category, subcategory, or type changes
  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
  }, [category, subcategory, type, location.pathname]);

  // Infinite scroll observer
  useEffect(() => {
    if (!hasMore || loading) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage((prevPage) => prevPage + 1);
        }
      },
      { root: null, rootMargin: "200px", threshold: 1.0 }
    );

    if (observerRef.current) {
      observerRef.current.observe(document.getElementById("loadMoreTrigger"));
    }

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [hasMore, loading]);

  const handleMovieClick = (movieId) => {
    // Shuffle the current movies when a movie is clicked
    setMovies(prevMovies => {
      const shuffled = shuffleMovies(prevMovies);
      console.log('Movies shuffled:', shuffled.length); // Debug log
      return shuffled;
    });
    navigate(`/details/${type}/${movieId}`);
  };

  return (
    <>
      <div className="card-container">
        {movies.map((movie) => (
          <Card
            key={movie.id}
            image={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            title={movie.title || movie.name}
            description={movie.overview?.substring(0, 150) + "..."}
            onClick={() => handleMovieClick(movie.id)}
          />
        ))}
      </div>

      {loading && <Loader />}

      {/* Invisible element that triggers the observer */}
      {hasMore && !loading && <div id="loadMoreTrigger" style={{ height: "1px" }} />}
    </>
  );
};

export default MoviesCard;
