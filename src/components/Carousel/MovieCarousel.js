import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/autoplay";
import "./MovieCarousel.css";

const TMDB_API_KEY = "474ec788cd07b304857c757670a8f61d";
const TMDB_API_URL = "https://api.themoviedb.org/3/movie/popular?api_key=" + TMDB_API_KEY + "&language=en-US&page=1";

const MovieCarousel = () => {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const response = await fetch(TMDB_API_URL);
      const data = await response.json();
      if (data.results) {
        const randomMovies = data.results
          .sort(() => 0.5 - Math.random()) // Shuffle the movies
          .slice(0, 5) // Get only 5 movies
          .map((movie) => ({
            id: movie.id,
            title: movie.title,
            image: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
            description: movie.overview || "No description available.",
          }));

        setMovies(randomMovies);
      }
    } catch (error) {
      console.error("Error fetching movies:", error);
    }
  };

  return (
    <div className="movie-carousel">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={20}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 4000 }}
        loop={true}
      >
        {movies.map((movie) => (
          <SwiperSlide key={movie.id}>
            <div className="movie-slide">
              {/* Left: Movie Image */}
              <div className="movie-image">
                <img src={movie.image} alt={movie.title} />
              </div>

              {/* Right: Movie Details */}
              <div className="movie-details">
                <h3>{movie.title}</h3>
                <p>{movie.description}</p>
                <button className="watch-now">Watch Now</button>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default MovieCarousel;
