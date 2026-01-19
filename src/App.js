import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import "./App.css";
import Sidebar from "./components/Sidebar/Sidebar";
import BottomNav from "./components/BottomNav/BottomNav";
import MovieCarousel from "./components/Carousel/MovieCarousel";
import Movies from "./pages/Movies"; // Popular movies
import Watchlist from "./pages/Watchlist"; // Upcoming
import Favorites from "./pages/Favorites"; // Top Rated
import Home from "./pages/Home";
import TVShows from "./pages/TVshows";
import TrueStoryMovies from "./pages/TrueStoryMovies";
import GenrePage from "./pages/GenrePage";
import CategoriesPage from "./pages/CategoriesPage";
import MovieDetails from './pages/MovieDetails';

function App() {
  return (
    <Router>
      <div className="App">
        <Sidebar />
        <main>
          {/* MovieCarousel will now be rendered within the Home component */}          
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/genre/:type/:genreId" element={<GenrePage />} />
            <Route path="/category/:type/:category" element={<CategoriesPage />} />
            <Route path="/tv_shows" element={<TVShows />} />
            <Route path="/true_story" element={<TrueStoryMovies />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/details/:type/:id" element={<MovieDetails />} />
          </Routes>
        </main>
        {/* <BottomNav /> */}
      </div>
    </Router>
  );
}

export default App;
