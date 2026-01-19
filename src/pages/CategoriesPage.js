import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MoviesCard from "../components/Card/MoviesCard";
import Loader from "../components/Loader/Loader";
import DetailedCarouselCard from "../components/Card/DetailedCarouselCard";
import "./CategoriesPage.css";

// Import react-slick and its CSS
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const API_KEY = "474ec788cd07b304857c757670a8f61d";
const BASE_URL = "https://api.themoviedb.org/3";

const CategoriesPage = () => {
  const { type, category } = useParams();
  const navigate = useNavigate();
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [heroItems, setHeroItems] = useState([]);
  const [heroLoading, setHeroLoading] = useState(true);
  const [heroItemProviders, setHeroItemProviders] = useState({});

  // Map category parameter to API endpoint and display name
  const categoryConfig = {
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
    },
    on_the_air: {
      name: "On The Air",
      endpoint: "on_the_air"
    },
    airing_today: {
      name: "Airing Today",
      endpoint: "airing_today"
    }
  };

  // Handle category change
  const handleCategoryChange = (newCategory) => {
    navigate(`/category/${type}/${newCategory}`);
  };

  // Set category name based on the URL parameter
  useEffect(() => {
    const config = categoryConfig[category];
    if (config) {
      setCategoryName(config.name);
    } else {
      setCategoryName("Unknown Category");
    }
  }, [category]);

  // Fetch hero items and their providers
  useEffect(() => {
    const fetchHeroItemsAndProviders = async () => {
      setHeroLoading(true);
      setHeroItems([]);
      setHeroItemProviders({});

      try {
        const config = categoryConfig[category];
        if (!config) return;

        // Construct the API endpoint based on category and type
        let endpoint;
        if (category === 'trending') {
          endpoint = `${BASE_URL}/trending/${type}/day`;
        } else if (type === 'movie') {
          // For movies, use the correct endpoints
          if (category === 'upcoming') {
            endpoint = `${BASE_URL}/movie/upcoming`;
          } else if (category === 'now_playing') {
            endpoint = `${BASE_URL}/movie/now_playing`;
          } else {
            endpoint = `${BASE_URL}/movie/${config.endpoint}`;
          }
        } else if (type === 'tv') {
          // For TV shows, use the correct endpoints
          if (category === 'on_the_air') {
            endpoint = `${BASE_URL}/tv/on_the_air`;
          } else if (category === 'airing_today') {
            endpoint = `${BASE_URL}/tv/airing_today`;
          } else {
            endpoint = `${BASE_URL}/tv/${config.endpoint}`;
          }
        }

        const itemsResponse = await fetch(
          `${endpoint}?api_key=${API_KEY}&language=en-US&page=1`
        );

        if (!itemsResponse.ok) {
          throw new Error(`API request failed: ${itemsResponse.status}`);
        }

        const itemsData = await itemsResponse.json();
        const topItems = itemsData.results ? itemsData.results.slice(0, 8) : [];
        setHeroItems(topItems);

        // Fetch providers for each item
        const providersMap = {};
        const providerPromises = topItems.map(async (item) => {
          try {
            const providersResponse = await fetch(
              `${BASE_URL}/${type}/${item.id}/watch/providers?api_key=${API_KEY}`
            );
            if (!providersResponse.ok) {
              console.warn(`Could not fetch providers for ${type} ${item.id}: ${providersResponse.status}`);
              providersMap[item.id] = [];
            } else {
              const providersData = await providersResponse.json();
              const usProviders = providersData.results?.US;
              providersMap[item.id] = usProviders?.flatrate || [];
            }
          } catch (error) {
            console.error(`Error fetching providers for ${type} ${item.id}:`, error);
            providersMap[item.id] = [];
          }
        });

        await Promise.all(providerPromises);
        setHeroItemProviders(providersMap);

      } catch (error) {
        console.error("Error fetching hero items:", error);
        setHeroItems([]);
        setHeroItemProviders({});
      } finally {
        setHeroLoading(false);
      }
    };

    if (category) {
      fetchHeroItemsAndProviders();
    } else {
      setHeroItems([]);
      setHeroItemProviders({});
      setHeroLoading(false);
    }
  }, [type, category]);

  // react-slick settings for the carousel
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    nextArrow: <SampleNextArrow />,
    prevArrow: <SamplePrevArrow />,
  };

  // Custom arrow components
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
    <div className="categories-page">
      {/* Category Selector */}
      <div className="category-selector mb-4 mt-0">
        {Object.entries(categoryConfig).map(([key, config]) => (
          <button
            key={key}
            className={`category-button ${category === key ? 'active' : ''}`}
            onClick={() => handleCategoryChange(key)}
          >
            {config.name}
          </button>
        ))}
      </div>

      {/* Display the category name */}
      {categoryName && (
        <div className="category-title">
          {categoryName} {type === 'movie' ? 'Movies' : 'TV Shows'}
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
              />
            ))}
          </Slider>
        ) : (
          <p>No {type === "movie" ? "movies" : "TV shows"} found for this category.</p>
        )
      )}

      {/* Main content */}
      <MoviesCard
        category={category}
        type={type}
        key={`movies-${type}-${category}`}
      />
    </div>
  );
};

export default CategoriesPage; 