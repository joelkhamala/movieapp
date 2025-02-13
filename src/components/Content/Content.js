import React from "react";
import "./Content.css";
import Card from "../Card/Card";

const cardData = [
    {
      image: "https://image.tmdb.org/t/p/w500/abc123.jpg",
      title: "Inception",
      description: "A mind-bending thriller by Christopher Nolan.",
    },
    {
      image: "https://image.tmdb.org/t/p/w500/xyz456.jpg",
      title: "Interstellar",
      description: "A journey through space and time.",
    },
    {
      image: "https://image.tmdb.org/t/p/w500/mno789.jpg",
      title: "The Dark Knight",
      description: "Gotham's hero rises to face chaos.",
    },
    {
      image: "https://image.tmdb.org/t/p/w500/pqr987.jpg",
      title: "Avengers: Endgame",
      description: "The ultimate battle for the universe.",
    },
  ];
  

const Content = () => {
  return (
    <main className="content">
      <p>Welcome to the mobile UI design!</p>
      <div className="card-container">
        {cardData.map((item, index) => (
          <Card
            key={index}
            image={item.image}
            title={item.title}
            description={item.description}
          />
        ))}
      </div>
    </main>
  );
};

export default Content;
