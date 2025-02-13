import React, { useEffect, useState } from "react"; 
import { useParams } from "react-router-dom"; 
import MoviesCard from "../components/Card/MoviesCard"; 
import Loader from "../components/Loader/Loader";

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key
const BASE_URL = "https://api.themoviedb.org/3"; // Base API URL

const GenrePage = () => { 
  const { type, genreId } = useParams(); // Get selected type and genreId from the URL
  const [genreName, setGenreName] = useState(""); // State to store the genre name
  const [loading, setLoading] = useState(true); // State to handle loading

  // Fetch the genre name based on the type and genreId
  useEffect(() => {
    const fetchGenreName = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/genre/${type}/list?api_key=${API_KEY}`
        );
        const data = await response.json();
        const genre = data.genres.find((g) => g.id.toString() === genreId);
        setGenreName(genre ? genre.name : "Unknown Genre"); // Set the genre name
      } catch (error) {
        console.error("Error fetching genre name:", error);
        setGenreName("Unknown Genre"); // Fallback in case of an error
      } finally {
        setLoading(false); // Set loading to false after fetching
      }
    };

    fetchGenreName();
  }, [type, genreId]); // Re-fetch when type or genreId changes

  if (loading) {
    return <Loader />; // Show a loading state while fetching
  }

  return ( 
    <div className="genre-page"> 
      <h1>{type === "movie" ? "Movies" : "TV Shows"} in {genreName}</h1> 
      <MoviesCard 
        category="genre" 
        subcategory={genreId} 
        type={type} // Pass the type to MoviesCard
      /> 
    </div> 
  ); 
};

export default GenrePage;