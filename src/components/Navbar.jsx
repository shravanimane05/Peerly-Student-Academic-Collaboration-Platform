import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, MessageSquare, Users, LogOut, User as UserIcon, LayoutDashboard, Bookmark } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">Peerly</span>
            </Link>
            
            {user && (
              <div className="hidden md:ml-8 md:flex md:space-x-8">
                <Link to="/" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 border-b-2 border-transparent hover:border-indigo-500 transition-colors">
                  <LayoutDashboard className="h-4 w-4 mr-1" /> Dashboard
                </Link>
                <Link to="/forum" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-indigo-500 transition-colors">
                  <MessageSquare className="h-4 w-4 mr-1" /> Forum
                </Link>
                <Link to="/notes" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-indigo-500 transition-colors">
                  <BookOpen className="h-4 w-4 mr-1" /> Notes
                </Link>
                <Link to="/tutoring" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-indigo-500 transition-colors">
                  <Users className="h-4 w-4 mr-1" /> Tutoring
                </Link>
                <Link to="/bookmarks" className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-500 hover:text-gray-900 border-b-2 border-transparent hover:border-indigo-500 transition-colors">
                  <Bookmark className="h-4 w-4 mr-1" /> Bookmarks
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 px-3 py-1 bg-indigo-50 rounded-full">
                  <span className="text-sm font-semibold text-indigo-700 capitalize">{user.role}</span>
                </div>
                <Link to="/profile" className="flex items-center space-x-2 group">
                  <div className="h-8 w-8 rounded-full bg-indigo-600 flex items-center justify-center border-2 border-transparent group-hover:border-indigo-300 transition-all">
                    <span className="text-white text-xs font-bold">{initials}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 hidden sm:block">{user.name}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex space-x-4">
                <Link to="/login" className="text-gray-500 hover:text-gray-900 px-3 py-2 text-sm font-medium">Login</Link>
                <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
