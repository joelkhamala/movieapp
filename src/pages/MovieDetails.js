import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { FaPlay, FaStar, FaClock, FaCalendarAlt, FaLanguage, FaYoutube, FaLock, FaInfoCircle, FaExternalLinkAlt, FaSpinner, FaPlayCircle } from 'react-icons/fa';
import MoviesCard from '../components/Card/MoviesCard';
import Loader from '../components/Loader/Loader';
import logo from '../assets/logo.png';
import './MovieDetails.css';

const API_KEY = "474ec788cd07b304857c757670a8f61d";
const BASE_URL = "https://api.themoviedb.org/3";

// Streaming service URLs mapping with their respective ID formats and patterns
const STREAMING_URLS = {
  'Netflix': {
    baseUrl: 'https://www.netflix.com/title/',
    getId: (movie) => movie.netflix_id || movie.external_ids?.netflix_id || null,
    validateUrl: (url) => url.startsWith('https://www.netflix.com/title/'),
    tooltip: 'Available on Netflix'
  },
  'Amazon Prime': {
    baseUrl: 'https://www.amazon.com/gp/video/detail/',
    getId: (movie) => movie.amazon_id || movie.external_ids?.amazon_id || null,
    validateUrl: (url) => url.startsWith('https://www.amazon.com/gp/video/detail/'),
    tooltip: 'Available on Amazon Prime'
  },
  'Disney Plus': {
    baseUrl: 'https://www.disneyplus.com/movies/',
    getId: (movie) => movie.disney_id || movie.external_ids?.disney_id || null,
    validateUrl: (url) => url.startsWith('https://www.disneyplus.com/movies/'),
    tooltip: 'Available on Disney+'
  },
  'HBO Max': {
    baseUrl: 'https://play.hbomax.com/',
    getId: (movie) => movie.hbo_id || movie.external_ids?.hbo_id || null,
    validateUrl: (url) => url.startsWith('https://play.hbomax.com/'),
    tooltip: 'Available on HBO Max'
  },
  'Hulu': {
    baseUrl: 'https://www.hulu.com/',
    getId: (movie) => movie.hulu_id || movie.external_ids?.hulu_id || null,
    validateUrl: (url) => url.startsWith('https://www.hulu.com/'),
    tooltip: 'Available on Hulu'
  },
  'Apple TV Plus': {
    baseUrl: 'https://tv.apple.com/',
    getId: (movie) => movie.apple_id || movie.external_ids?.apple_id || null,
    validateUrl: (url) => url.startsWith('https://tv.apple.com/'),
    tooltip: 'Available on Apple TV+'
  },
  'Peacock': {
    baseUrl: 'https://www.peacocktv.com/',
    getId: (movie) => movie.peacock_id || movie.external_ids?.peacock_id || null,
    validateUrl: (url) => url.startsWith('https://www.peacocktv.com/'),
    tooltip: 'Available on Peacock'
  },
  'Paramount Plus': {
    baseUrl: 'https://www.paramountplus.com/',
    getId: (movie) => movie.paramount_id || movie.external_ids?.paramount_id || null,
    validateUrl: (url) => url.startsWith('https://www.paramountplus.com/'),
    tooltip: 'Available on Paramount+'
  },
  'Showtime': {
    baseUrl: 'https://www.showtime.com/',
    getId: (movie) => movie.showtime_id || movie.external_ids?.showtime_id || null,
    validateUrl: (url) => url.startsWith('https://www.showtime.com/'),
    tooltip: 'Available on Showtime'
  },
  'Starz': {
    baseUrl: 'https://www.starz.com/',
    getId: (movie) => movie.starz_id || movie.external_ids?.starz_id || null,
    validateUrl: (url) => url.startsWith('https://www.starz.com/'),
    tooltip: 'Available on Starz'
  }
};

const MovieDetails = () => {
  const { id, type } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchTerm = location.state?.searchTerm;
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [streamingSources, setStreamingSources] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [error, setError] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const constructStreamingUrl = (provider, movieData) => {
    try {
      const service = STREAMING_URLS[provider.provider_name];
      if (!service) return null;

      const id = service.getId(movieData);
      if (!id) return null;

      const url = `${service.baseUrl}${id}`;
      return service.validateUrl(url) ? url : null;
    } catch (error) {
      console.error(`Error constructing URL for ${provider.provider_name}:`, error);
      return null;
    }
  };

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setError(null);
        // Fetch movie details with videos and external IDs
        const response = await fetch(
          `${BASE_URL}/${type}/${id}?api_key=${API_KEY}&append_to_response=videos,credits,external_ids`
        );
        if (!response.ok) {
          throw new Error(`API request failed: ${response.status}`);
        }
        const data = await response.json();
        setMovie(data);

        // Find the official trailer
        const trailers = data.videos?.results || [];
        const officialTrailer = trailers.find(
          video => video.type === "Trailer" && video.site === "YouTube"
        ) || trailers[0];
        setTrailer(officialTrailer);

        // Fetch streaming sources (TMDB)
        const providersResponse = await fetch(
          `${BASE_URL}/${type}/${id}/watch/providers?api_key=${API_KEY}`
        );
        if (!providersResponse.ok) {
          throw new Error(`Providers API request failed: ${providersResponse.status}`);
        }
        const providersData = await providersResponse.json();
        // console.log('TMDB Providers Data:', providersData); // Log TMDB providers data
        const usProviders = providersData.results?.US || {};
        // console.log('TMDB US Providers Data:', usProviders); // Log TMDB US providers data

        // Combine all available streaming sources with their URLs
        const sources = [
          ...(usProviders.flatrate || []).map(p => ({
            ...p,
            type: 'Subscription',
            url: constructStreamingUrl(p, data),
            tooltip: STREAMING_URLS[p.provider_name]?.tooltip || 'Available for streaming'
          })),
          ...(usProviders.rent || []).map(p => ({
            ...p,
            type: 'Rent',
            url: constructStreamingUrl(p, data),
            tooltip: STREAMING_URLS[p.provider_name]?.tooltip || 'Available for rent'
          })),
          ...(usProviders.buy || []).map(p => ({
            ...p,
            type: 'Buy',
            url: constructStreamingUrl(p, data),
            tooltip: STREAMING_URLS[p.provider_name]?.tooltip || 'Available for purchase'
          }))
        ];
        setStreamingSources(sources);
        // console.log('Combined Streaming Sources (TMDB):', sources); // Log combined TMDB sources

      } catch (error) {
        console.error('Error fetching movie details:', error);
        setError(error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id, type]);

  const handleStreamingClick = (source) => {
    try {
      if (source.url) {
        window.open(source.url, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.error('Error opening streaming link:', error);
      setError('Failed to open streaming link');
    }
  };

  const handleGenreClick = (genreId) => {
    navigate(`/genre/${type}/${genreId}`);
  };

  if (loading) return <Loader />;
  if (!movie) return <div>Movie not found</div>;
  if (error) return <div className="error-message">Error: {error.message}</div>;

  return (
    <div className="movie-details-page">
      {/* Hero Section */}
      <div 
        className="movie-hero"
        style={{
          backgroundImage: `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`
        }}
      >
        <div className="hero-overlay">
          <div className="hero-content">
            <h1>{movie.title || movie.name}</h1>
            <div className="movie-meta">
              <span><FaStar /> {movie.vote_average.toFixed(1)}</span>
              <span><FaClock /> {movie.runtime} min</span>
              <span><FaCalendarAlt /> {movie.release_date?.split('-')[0]}</span>
              <span><FaLanguage /> {movie.original_language.toUpperCase()}</span>
              {/* Genre List */}
              {movie.genres && movie.genres.length > 0 && (
                <span className="genre-list">
                  <strong>Genres:</strong>
                  {movie.genres.map((genre, index) => (
                    <span 
                      key={genre.id} 
                      className="genre-item"
                      onClick={() => handleGenreClick(genre.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      {genre.name}{index < movie.genres.length - 1 ? '' : ''}
                    </span>
                  ))}
                </span>
              )}
            </div>

            <p className="movie-overview">{movie.overview}</p>

            {/* Action Buttons Container */}
            <div className="action-buttons-container">
              {/* Trailer Button - Only show if trailer exists */}
              {trailer && (
                <button 
                  className="action-button trailer-button"
                  onClick={() => setShowTrailer(true)}
                >
                  <FaYoutube /> Watch Trailer
                </button>
              )}

              {/* Available On Button - Only show if there are streaming sources */}
              {streamingSources.length > 0 && (
                <button 
                  className="action-button available-on-button"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  <FaPlayCircle /> Available On
                  <span className="button-arrow">{isExpanded ? '▼' : '▶'}</span>
                </button>
              )}
            </div>

            {/* Available On Sources */}
            {streamingSources.length > 0 && (
              <div className={`available-on-sources ${isExpanded ? 'expanded' : ''}`}>
                <div className={`sources-grid ${isExpanded ? 'expanded' : ''}`}>
                  {streamingSources.map((source, index) => (
                    <button
                      key={index}
                      className={`watchmode-button ${!source.url ? 'disabled' : ''}`}
                      onClick={() => source.url && handleStreamingClick(source)}
                      disabled={!source.url}
                      title={source.tooltip}
                    >
                      <div className="source-logo">
                        <img 
                          src={`https://image.tmdb.org/t/p/original${source.logo_path}`}
                          alt={source.provider_name}
                          onError={(e) => {
                            e.target.src = 'https://placehold.co/100x100/333/666?text=Stream';
                          }}
                        />
                      </div>
                      <div className="source-info">
                        <span className="source-name">{source.provider_name}</span>
                        <span className="source-type">{source.type}</span>
                      </div>
                      {source.url ? (
                        <FaExternalLinkAlt className="external-link-icon" />
                      ) : (
                        <FaLock className="lock-icon" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      {showTrailer && trailer && (
        <div className="trailer-modal" onClick={() => setShowTrailer(false)}>
          <div className="trailer-modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-trailer" onClick={() => setShowTrailer(false)}>×</button>
            <div className="trailer-container">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
                title="Movie Trailer"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <div className="trailer-logo-overlay">
                <img src={logo} alt="TunaWatch Logo" className="trailer-logo" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Suggested Movies/Search Results */}
      <div className="suggested-movies-section">
        <br />
        <h2 className="section-title mt-4 mb-4">{searchTerm ? 'Search Results' : 'Similar Movies'}</h2>
        <br />
         <MoviesCard 
           category={searchTerm ? 'search' : 'similar'}
           subcategory={!searchTerm ? movie?.genres?.[0]?.id : null}
           type={type} 
           searchTerm={searchTerm}
         />
      </div>
    </div>
  );
};

export default MovieDetails; 