import React from "react";
import MoviesCard from "../components/Card/MoviesCard";

const Movies = () => {
  return (
    <div>
      <h1>Popular Movies</h1>
      <MoviesCard category="popular" type="movie" />
    </div>
  );
};

export default Movies;
