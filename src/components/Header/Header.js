import React, { useState } from 'react';
import './Header.css';
import Sidebar from '../Sidebar/Sidebar';

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <>
      <header className="header">
        <h1 className="header-title">Joels Movie DB</h1>
        <button className="header-menu" onClick={toggleSidebar}>☰</button>
      </header>
      {/* <Sidebar isOpen={isSidebarOpen} onClose={toggleSidebar} /> */}
    </>
  );
};

export default Header;