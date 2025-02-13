import React from "react";
import MoviesCard from "../components/Card/MoviesCard";

const TVShows = () => {
  return (
    <div>
      <h1>Popular TV Shows</h1>
      <MoviesCard category="tv_shows" type="tv" />
    </div>
  );
};

export default TVShows;