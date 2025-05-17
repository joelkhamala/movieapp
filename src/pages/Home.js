import React from "react";
import MoviesCard from "../components/Card/MoviesCard";

const Home = () => {
  return(
    <>
    <h1>Welcome to the Movie App</h1>
    <MoviesCard type="movie" />
  </>
);
};

export default Home;