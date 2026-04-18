import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Home from './Home';
import Login from './Login';
import MyApplications from './myapplications';
import EmployerDashboard from './EmployeerDashboard';
import Profile from './Profile';
import JobDetails from './JobDetails';
import AdminDashboard from './AdminDashboard';
import Signup from './Signup';
import Network from './Network';
import Messages from './Messages';
import NewsDetails from './NewsDetails';
import NewsList from './NewsList';
import PostDetails from './PostDetails';
import Navbar from './components/Navbar';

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
    <>
      <Toaster position="bottom-right" toastOptions={{ style: { background: '#333', color: '#fff', fontSize: '14px', borderRadius: '8px' } }} />
      <Router>
        <Navbar user={user} setUser={setUser} />
        <Routes>
          <Route path="/" element={<Home user={user} setUser={setUser} />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/jobs" element={<Home user={user} setUser={setUser} />} />
          <Route path="/job/:id" element={<JobDetails />} />
          <Route path="/applications" element={<MyApplications />} />
          <Route path="/employer-dashboard" element={<EmployerDashboard setUser={setUser} />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<AdminDashboard setUser={setUser} />} />
          <Route path="/signup" element={<Signup setUser={setUser} />} />
          <Route path="/network" element={<Network />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/news/all" element={<NewsList />} />
          <Route path="/news/:id" element={<NewsDetails />} />
          <Route path="/post/:id" element={<PostDetails user={user} />} />
        </Routes>
      </Router>
    </>
  );
}