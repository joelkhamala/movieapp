import React from "react";
import MoviesCard from "../components/Card/MoviesCard";
import MovieCarousel from "../components/Carousel/MovieCarousel";

const Home = () => {
  return(
    <>
    <MovieCarousel />
    <MoviesCard type="movie" />
  </>
);
};

export default Home;