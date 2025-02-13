import React from "react";
import MoviesCard from "../components/Card/MoviesCard";

const Watchlist = () => {
  return (
    <div>
      <h1>Upcoming Movies</h1>
      <MoviesCard category="upcoming" />
    </div>
  );
};

export default Watchlist;