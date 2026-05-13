import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Brain, Home, MessageCircle, Heart, BookOpen, User, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';

const LandNav = ({ isLoggedIn }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
    { path: '/mood', icon: Heart, label: 'Mood' },
    { path: '/resources', icon: BookOpen, label: 'Resources' },
    { path: '/dashboard', icon: User, label: 'Dashboard' },
    { path: '/login', icon: LogIn, label: 'Login' },
  ];

  const handleNavClick = (path) => {
    if (path === '/') {
      navigate('/');
    } else if (!isLoggedIn) {
      navigate('/login');
    } else {
      navigate(path);
    }
  };

  return (
    <nav className="bg-background/80 backdrop-blur-md border-b border-card sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className="p-2 bg-gradient-to-r from-primary to-secondary rounded-xl shadow-lg"
            >
              <Brain className="h-6 w-6 text-white" />
            </motion.div>
            <span className="text-xl font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              MindEase
            </span>
          </Link>
          <div className="hidden md:flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item.path)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-primary/20 text-primary shadow-sm'
                      : 'text-text-muted hover:text-white hover:bg-card'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default LandNav;