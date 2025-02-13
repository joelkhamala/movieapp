import React from "react";
import MoviesCard from "../components/Card/MoviesCard";

const Favorites = () => {
  return (
    <div>
      <h1>Top Rated Movies</h1>
      <MoviesCard category="top_rated" />
    </div>
  );
};

export default Favorites;