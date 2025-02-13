import React, { useState } from 'react';
import './BottomNav.css';

const BottomNav = () => {
  const [activeTab, setActiveTab] = useState("home");

  return (
    <nav className="bottom-nav">
      <div 
        className={`nav-item ${activeTab === "home" ? "active" : ""}`} 
        onClick={() => setActiveTab("home")}
      >
        <span>🏠</span>
        <span>Home</span>
      </div>

      <div 
        className={`nav-item ${activeTab === "search" ? "active" : ""}`} 
        onClick={() => setActiveTab("search")}
      >
        <span>🔍</span>
        <span>Search</span>
      </div>

      <div 
        className={`nav-item ${activeTab === "profile" ? "active" : ""}`} 
        onClick={() => setActiveTab("profile")}
      >
        <span>👤</span>
        <span>Profile</span>
      </div>
    </nav>
  );
};

export default BottomNav;
