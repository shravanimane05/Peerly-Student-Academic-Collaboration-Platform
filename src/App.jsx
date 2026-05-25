import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { BookmarkProvider } from './context/BookmarkContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Forum from './pages/Forum';
import ForumDetail from './pages/ForumDetail';
import Notes from './pages/Notes';
import NoteDetail from './pages/NoteDetail';
import Tutoring from './pages/Tutoring';
import Profile from './pages/Profile';
import Bookmarks from './pages/Bookmarks';
import Login from './pages/Login';
import Register from './pages/Register';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );
  
  if (!user) return <Navigate to="/login" />;
  
  return children;
};

export default function App() {
  return (
    <Router>
      <BookmarkProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="forum" element={<Forum />} />
            <Route path="forum/:id" element={<ForumDetail />} />
            <Route path="notes" element={<Notes />} />
            <Route path="notes/:id" element={<NoteDetail />} />
            <Route path="tutoring" element={<Tutoring />} />
            <Route path="profile" element={<Profile />} />
            <Route path="bookmarks" element={<Bookmarks />} />
          </Route>
        </Routes>
      </BookmarkProvider>
    </Router>
  );
}
