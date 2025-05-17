import React, { useEffect, useState, useRef } from "react";
import Card from "./Card";
import Loader from "../Loader/Loader";
import "./Card.css";

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key
const BASE_URL = "https://api.themoviedb.org/3"; // Base API URL

const MoviesCard = ({ category, subcategory = null, type }) => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef(null); // Ref for intersection observer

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
        if (!subcategory) return null;
        url = `${BASE_URL}/discover/${type}`;
        params.append("with_genres", subcategory);
        break;

      default:
        url = `${BASE_URL}/${type}/popular`;
    }

    return `${url}?${params.toString()}`;
  };

  // Fetch movies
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

        // Append new movies to the list
        setMovies((prevMovies) =>
          page === 1 ? data.results : [...prevMovies, ...data.results]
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

  // Infinite scroll observer
  useEffect(() => {
    if (!hasMore || loading) return; // Stop observing if no more movies or loading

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

  return (
    <>
      <div className="card-container">
        {movies.map((movie) => (
          <Card
            key={movie.id}
            image={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            title={movie.title || movie.name}
            description={movie.overview?.substring(0, 150) + "..."}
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
