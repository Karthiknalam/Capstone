import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Menu,
  X,
  MessageCircle,
  Activity,
  BookOpen,
  LayoutDashboard,
  LogOut,
  ClipboardList
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Get authentication state and logout function
  const { isAuthenticated, logout } = useAuth();

  // List of routes where the Navbar should not be visible
  const hideNavbarRoutes = ["/", "/login", "/forgot-password", "/reset-password"];

  // Hide Navbar if on public routes
  if (hideNavbarRoutes.includes(location.pathname)) return null;

  // Safety check: if not authenticated and not on a hidden route
  if (!isAuthenticated) return null;

  const navItems = [
    { path: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
    { path: '/chat',       label: 'Chat',        icon: MessageCircle },
    { path: '/mood-tracker', label: 'Mood',      icon: Activity },
    { path: '/assessment', label: 'Assessment',  icon: ClipboardList },
    { path: '/resources',  label: 'Resources',   icon: BookOpen },
  ];

  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="bg-background/80 border-b border-card backdrop-blur-md shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <Brain className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              MindEase
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-2xl font-medium transition-all flex items-center gap-2 ${
                      isActive
                        ? 'bg-primary text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]'
                        : 'text-text-muted hover:text-white hover:bg-card'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </motion.div>
                </Link>
              );
            })}

            {/* Logout Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="px-4 py-2 rounded-2xl font-medium text-red-500 hover:bg-red-500/10 hover:text-red-400 transition-all flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </motion.button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-text hover:bg-card transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden pb-4"
          >
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                >
                  <div
                    className={`px-4 py-3 rounded-2xl font-medium transition-all flex items-center gap-2 mb-2 ${
                      isActive
                        ? 'bg-primary text-white shadow-lg'
                        : 'text-text-muted hover:bg-card hover:text-white'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </div>
                </Link>
              );
            })}

            {/* Mobile Logout Button */}
            <button
              onClick={() => {
                setIsOpen(false);
                handleLogout();
              }}
              className="w-full px-4 py-3 rounded-2xl font-medium text-red-500 hover:bg-red-500/10 transition-all flex items-center gap-2"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </motion.div>
        )}
      </div>
    </nav>
  );
}
