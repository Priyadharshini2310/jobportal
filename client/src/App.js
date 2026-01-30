import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Home from './Home';
import JobDetails from './JobDetails';
import Login from './Login';
import MyApplications from './myapplications';
import EmployerDashboard from './EmployeerDashboard';
import Profile from './Profile';

export default function App() {
  const [user, setUser] = useState(null);

  // Check for saved user login on app start
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home user={user} setUser={setUser} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/job/:id" element={<JobDetails />} />
        {/* --- ADD THIS NEW ROUTE --- */}
        <Route path="/applications" element={<MyApplications />} />
        <Route path="/employer-dashboard" element={<EmployerDashboard setUser={setUser} />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
  );
}