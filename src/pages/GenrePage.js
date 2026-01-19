import React, { useEffect, useState } from "react"; 
import { useParams, useNavigate } from "react-router-dom"; 
import MoviesCard from "../components/Card/MoviesCard"; 
import Loader from "../components/Loader/Loader";
// import Card from "../components/Card/Card"; // Import Card component (or a suitable carousel item component)
import DetailedCarouselCard from "../components/Card/DetailedCarouselCard"; // Import the new component
import "./GenrePage.css"; 

// Import react-slick and its CSS
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const API_KEY = "474ec788cd07b304857c757670a8f61d"; // Replace with your actual API key
const BASE_URL = "https://api.themoviedb.org/3"; // Base API URL

const GenrePage = () => { 
  const { type, genreId } = useParams(); // Get selected type and genreId from the URL
  const navigate = useNavigate();
  const [genreName, setGenreName] = useState(""); // State to store the genre name
  const [loading, setLoading] = useState(true); // This might be for the main content below the hero
  const [heroItems, setHeroItems] = useState([]); // State for multiple hero items
  const [heroLoading, setHeroLoading] = useState(true); 
  const [heroItemProviders, setHeroItemProviders] = useState({}); // State to store providers for each hero item

  // Category configuration
  const baseCategories = {
    popular: {
      name: "Popular",
      endpoint: "popular"
    },
    trending: {
      name: "Trending",
      endpoint: "trending"
    },
    top_rated: {
      name: "Top Rated",
      endpoint: "top_rated"
    }
  };

  const tvCategories = {
    ...baseCategories,
    on_the_air: {
      name: "On The Air",
      endpoint: "on_the_air"
    },
    airing_today: {
      name: "Airing Today",
      endpoint: "airing_today"
    }
  };

  const categoryConfig = type === 'tv' ? tvCategories : baseCategories;

  // Handle category change
  const handleCategoryChange = (newCategory) => {
    navigate(`/category/${type}/${newCategory}`);
  };

  // Fetch the genre name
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
      }
    };

    fetchGenreName();
  }, [type, genreId]); // Re-fetch when type or genreId changes

  // Fetch a list of hero items for the genre and their providers
  useEffect(() => {
    const fetchHeroItemsAndProviders = async () => {
      setHeroLoading(true);
      setHeroItems([]); // Clear previous items
      setHeroItemProviders({}); // Clear previous providers

      try {
        // Fetch top-rated items for the carousel
        const itemsResponse = await fetch(
          `${BASE_URL}/discover/${type}?api_key=${API_KEY}&language=en-US&sort_by=vote_average.desc&vote_count.gte=100&with_genres=${genreId}&page=1`
        );
        if (!itemsResponse.ok) {
          throw new Error(`API request failed: ${itemsResponse.status}`);
        }
        const itemsData = await itemsResponse.json();
        // Take a limited number of results for the carousel, e.g., 5-10
        const topItems = itemsData.results ? itemsData.results.slice(0, 8) : []; 
        setHeroItems(topItems);

        // Fetch providers for each item concurrently
        const providersMap = {};
        const providerPromises = topItems.map(async (item) => {
          try {
            const providersResponse = await fetch(
              `${BASE_URL}/${type}/${item.id}/watch/providers?api_key=${API_KEY}`
            );
            if (!providersResponse.ok) {
              console.warn(`Could not fetch providers for ${type} ${item.id}: ${providersResponse.status}`);
              providersMap[item.id] = []; // Set empty array on error
            } else {
              const providersData = await providersResponse.json();
              const usProviders = providersData.results?.US; // Get providers for the US
              providersMap[item.id] = usProviders?.flatrate || []; // Store flatrate providers or empty array
            }
          } catch (error) {
            console.error(`Error fetching providers for ${type} ${item.id}:`, error);
            providersMap[item.id] = []; // Set empty array on error
          }
        });

        await Promise.all(providerPromises); // Wait for all provider fetches to complete
        setHeroItemProviders(providersMap);

      } catch (error) {
        console.error("Error fetching hero items:", error);
        setHeroItems([]);
        setHeroItemProviders({});
      } finally {
        setHeroLoading(false);
      }
    };

    if (genreId) { 
      fetchHeroItemsAndProviders();
    } else {
      setHeroItems([]);
      setHeroItemProviders({});
      setHeroLoading(false);
    }
  }, [type, genreId]); 

  // react-slick settings for the carousel
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000, // Change slide every 5 seconds
    // Add arrows for navigation
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
    // You can add more settings here like responsive breakpoints
  };

  // Custom arrow components (optional, you can use default ones)
  function SampleNextArrow(props) {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{ ...style, display: "block", right: "20px", zIndex: 1 }}
        onClick={onClick}
      />
    );
  }

  function SamplePrevArrow(props) {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{ ...style, display: "block", left: "20px", zIndex: 1 }}
        onClick={onClick}
      />
    );
  }

  return ( 
    <div className="genre-page">
      <br />
      {/* Category Selector */}
      <div className="category-selector">
        {Object.entries(categoryConfig).map(([key, config]) => (
          <button
            key={key}
            className={`category-button ${type === key ? 'active' : ''}`}
            onClick={() => handleCategoryChange(key)}
          >
            {config.name}
          </button>
        ))}
      </div>

      {/* Display the genre name */}
      {genreName && (
        <div className="category-title">
          {genreName} {type === 'movie' ? 'Movies' : 'TV Shows'}
        </div>
      )}
      
      {heroLoading ? (
        <Loader />
      ) : (
        heroItems.length > 0 ? (
          <Slider {...settings}>
            {heroItems.map((item) => (
              <DetailedCarouselCard 
                key={`carousel-${item.id}`}
                item={item}
                type={type}
                streamingProviders={heroItemProviders[item.id] || []}
              />
            ))}
          </Slider>
        ) : (
          <p>No top {type === "movie" ? "movies" : "TV shows"} found for this genre.</p>
        )
      )}

      <MoviesCard 
        category="genre" 
        subcategory={genreId} 
        type={type}
        key={`movies-${type}-${genreId}`}
      /> 
    </div> 
  ); 
};

export default GenrePage;