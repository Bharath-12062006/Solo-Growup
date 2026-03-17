import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  return (
    <div className="font-inter w-full min-h-screen text-white relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 -left-32 w-[600px] h-[600px] bg-neonBlue/10 rounded-full blur-[120px] mix-blend-screen opacity-50"></div>
        <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-neonPurple/10 rounded-full blur-[100px] mix-blend-screen opacity-50"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(5,5,16,1)_100%)]"></div>
      </div>

      <div className="relative z-10 w-full h-full">
        <Routes>
          <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
          <Route path="/login" element={<Auth setToken={setToken} />} />
          <Route 
            path="/dashboard" 
            element={
              token ? <Dashboard /> : <Navigate to="/login" />
            } 
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;
