import React, { useEffect, useState } from "react";
import Card from "./Card";
import Loader from "../Loader/Loader";
import "./Card.css";
import LoadMoreButton from "../Button/LoadMoreButton";

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key
const BASE_URL = "https://api.themoviedb.org/3"; // Base API URL

const MoviesCard = ({ category, subcategory = null, type }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Generate API URL based on category
  const getCategoryUrl = () => {
    let url;
    let params = new URLSearchParams({
      api_key: API_KEY,
      language: "en-US",
      page: page,
    });

    switch (category) {
      case "popular":
      case "top_rated":
      case "upcoming":
      case "now_playing":
        url = `${BASE_URL}/${type}/${category}`;
        break;

      case "genre":
        if (!subcategory) return null; // Prevents request if no genre is selected
        url = `${BASE_URL}/discover/${type}`;
        params.append("with_genres", subcategory);
        break;

      case "documentary":
        url = `${BASE_URL}/discover/${type}`;
        params.append("with_genres", "99"); // Genre ID for Documentary
        break;

      case "true_story":
        url = `${BASE_URL}/discover/${type}`;
        params.append("with_keywords", "180547"); // Keyword ID for "Based on a True Story"
        break;

      case "comedy":
        url = `${BASE_URL}/discover/${type}`;
        params.append("with_genres", "35"); // Genre ID for Comedy
        break;

      case "tv_shows":
        url = `${BASE_URL}/tv/popular`;
        break;

      case "series":
        url = `${BASE_URL}/discover/tv`;
        params.append("sort_by", "popularity.desc");
        break;

      default:
        url = `${BASE_URL}/${type}/popular`;
    }

    return `${url}?${params.toString()}`;
  };

  // Fetch movies when category, subcategory, type, or page changes
  useEffect(() => {
    const fetchMovies = async () => {
      const url = getCategoryUrl();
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
    
        // Fetch streaming providers
        const moviesWithDetails = await Promise.all(
          data.results.map(async (item) => {
            const providers = await fetchStreamingProviders(item.id, type);
            return { 
              ...item, 
              streamingProviders: providers,
              tmdbRating: item.vote_average // Get TMDb rating
            };
          })
        );
    
        // Append new movies to the list
        setMovies((prevMovies) =>
          page === 1 ? moviesWithDetails : [...prevMovies, ...moviesWithDetails]
        );
        setHasMore(data.results.length === 20);
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMovies();
  }, [category, subcategory, type, page]);

  // Reset movies and page when category, subcategory, or type changes
  useEffect(() => {
    setMovies([]);
    setPage(1);
    setHasMore(true);
  }, [category, subcategory, type]);

  // Fetch streaming providers for a movie or TV show
  const fetchStreamingProviders = async (id, mediaType) => {
    const PROVIDERS_API_URL = `${BASE_URL}/${mediaType}/${id}/watch/providers?api_key=${API_KEY}`;
    try {
      const response = await fetch(PROVIDERS_API_URL);
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      const data = await response.json();
      return data.results?.US?.link || null;
    } catch (error) {
      console.error(`Error fetching providers for ${mediaType} ${id}:`, error);
      return null;
    }
  };

  // Load more movies
  const loadMoreMovies = () => {
    if (!loading) {
      setPage((prevPage) => prevPage + 1);
    }
  };

  return (
    <>
      <div className="card-container">
        {movies.map((movie) => (
          <Card
            key={movie.id}
            image={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            title={movie.title || movie.name} // Handle both Movies and TV shows
            description={movie.overview?.substring(0, 150) + "..."}
            streamingLink={movie.streamingProviders}
          />
        ))}
      </div>

      {loading && <Loader />}

      {hasMore && !loading && movies.length > 0 && (
        <LoadMoreButton onClick={loadMoreMovies} loading={loading} hasMore={hasMore} /> 
      )}
    </>
  );
};

export default MoviesCard;