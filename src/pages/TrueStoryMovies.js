import React from "react";
import MoviesCard from "../components/Card/MoviesCard";

const TrueStoryMovies = () => {
  return (
    <div>
      <h1>Based on a True Story</h1>
      <MoviesCard category="true_story" />
    </div>
  );
};

export default TrueStoryMovies;