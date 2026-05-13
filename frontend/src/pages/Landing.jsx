import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Heart, BookOpen, Shield, ArrowRight, Users } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import LandNav from '../components/LandNav';
import AnimatedBackground from '../components/AnimatedBackground';

const Landing = () => {
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleNavigate = (path) => {
    setIsNavigating(true);
    setTimeout(() => {
      navigate(path);
    }, 700);
  };

  const features = [
    {
      icon: MessageCircle,
      title: '24/7 AI Support',
      description: 'Always available when you need someone to talk to',
      gradient: 'from-primary to-primary-hover'
    },
    {
      icon: Heart,
      title: 'Mood Tracking',
      description: 'Monitor your mental health journey with insightful analytics',
      gradient: 'from-pink-500 to-rose-400'
    },
    {
      icon: BookOpen,
      title: 'Curated Resources',
      description: 'Access articles, videos, and guided meditations',
      gradient: 'from-secondary to-teal-400'
    },
    {
      icon: Shield,
      title: 'Private & Secure',
      description: 'Your mental health data is encrypted and protected',
      gradient: 'from-orange-500 to-amber-400'
    }
  ];

  const stats = [
    { number: '10K+', label: 'Students Helped' },
    { number: '24/7', label: 'Available Support' },
    { number: '95%', label: 'Satisfaction Rate' },
    { number: '50+', label: 'Universities' }
  ];

  return (
    <div className="min-h-screen relative bg-background text-text overflow-hidden">
      <AnimatePresence>
        {isNavigating && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[100] bg-gradient-to-t from-primary to-slate-950 pointer-events-none flex items-center justify-center"
          >
            <motion.div 
               initial={{ opacity: 0, scale: 0.8 }} 
               animate={{ opacity: 1, scale: 1 }} 
               transition={{ delay: 0.2, duration: 0.5 }}
               className="text-white text-4xl md:text-6xl font-bold tracking-widest uppercase shadow-black drop-shadow-2xl"
            >
               MindEase
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatedBackground />
      <LandNav isLoggedIn={false} />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 px-4">
        <div className="max-w-7xl mx-auto z-10 relative">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                <span className="bg-gradient-to-r from-primary via-purple-400 to-secondary bg-clip-text text-transparent drop-shadow-lg [text-shadow:0_0_30px_rgba(99,102,241,0.4)]">
                  MindEase
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-text mb-4 max-w-3xl mx-auto font-medium">
                Your 24/7 AI Mental Health Companion
              </p>
              <p className="text-lg text-text-muted mb-12 max-w-2xl mx-auto">
                Empowering students with personalized mental health support,
                mood tracking, and curated wellness resources.
              </p>
            </motion.div>

            {/* Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1, y: [0, -15, 0] }}
              transition={{ 
                 opacity: { duration: 0.8, delay: 0.2 },
                 scale: { duration: 0.8, delay: 0.2 },
                 y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 } 
              }}
              className="mb-14 relative"
            >
              <div className="relative max-w-2xl mx-auto">
                <div className="bg-card/40 border border-slate-700/50 backdrop-blur-xl rounded-3xl p-12 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                  <div className="flex flex-col sm:flex-row items-center justify-center space-y-6 sm:space-y-0 sm:space-x-8 text-white">
                    <div className="flex flex-col items-center space-y-3">
                      <div className="w-16 h-16 bg-gradient-to-r from-primary to-indigo-400 rounded-full flex items-center justify-center shadow-lg shadow-primary/30">
                        <Users className="h-8 w-8 text-white" />
                      </div>
                      <span className="text-sm text-text-muted font-medium">Students</span>
                    </div>
                    <div className="flex items-center space-x-2 text-primary opacity-80 rotate-90 sm:rotate-0">
                      <ArrowRight className="h-6 w-6" />
                      <Heart className="h-6 w-6 animate-pulse-glow text-pink-500 fill-pink-500" />
                      <ArrowRight className="h-6 w-6" />
                    </div>
                    <div className="flex flex-col items-center space-y-3">
                      <div className="w-16 h-16 bg-gradient-to-r from-secondary to-emerald-400 rounded-full flex items-center justify-center shadow-lg shadow-secondary/30">
                        <MessageCircle className="h-8 w-8 text-white" />
                      </div>
                      <span className="text-sm text-text-muted font-medium">AI Support</span>
                    </div>
                  </div>
                </div>
                {/* Floating Elements */}
                <motion.div
                  animate={{ y: [0, -15, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-6 -left-6 w-16 h-16 bg-primary rounded-full opacity-20 blur-2xl"
                />
                <motion.div
                  animate={{ y: [0, 15, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 1, ease: "easeInOut" }}
                  className="absolute -bottom-4 -right-8 w-16 h-16 bg-secondary rounded-full opacity-20 blur-2xl"
                />
              </div>
            </motion.div>

            <motion.div
              className="flex justify-center mt-12 relative w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {/* Unique glow behind button */}
              <motion.div 
                 animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                 transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                 className="absolute bg-primary/40 rounded-full blur-[40px] w-64 h-24 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              ></motion.div>

              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative z-10">
                <Button 
                  variant="primary" 
                  size="lg"
                  onClick={() => handleNavigate('/login')}
                  className="text-xl px-12 py-4 shadow-[0_0_20px_rgba(99,102,241,0.5)] hover:shadow-[0_0_35px_rgba(99,102,241,0.8)] border border-primary/50 relative overflow-hidden group flex items-center"
                >
                  <span className="relative z-10 flex items-center font-bold tracking-wide">
                    Get Started
                    <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1.5 transition-transform" />
                  </span>
                  {/* Shimmer effect inside button */}
                  <motion.div 
                    initial={{ x: '-150%' }}
                    animate={{ x: '150%' }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'linear', repeatDelay: 1 }}
                    className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 w-full"
                  />
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Ambient Gradients */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-primary rounded-full opacity-[0.05] blur-[100px]" />
          <div className="absolute bottom-10 left-0 w-[40rem] h-[40rem] bg-secondary rounded-full opacity-[0.05] blur-[100px]" />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-slate-900/50 border-y border-slate-800 relative z-10 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4 drop-shadow-md">
              Why Choose MindEase?
            </h2>
            <p className="text-lg text-text-muted max-w-2xl mx-auto">
              Comprehensive mental health support designed specifically for students.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card hover className="p-8 text-center h-full bg-card/60 border-slate-700/50">
                    <div className={`w-16 h-16 mx-auto mb-6 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform`}>
                      <Icon className="h-8 w-8 text-white drop-shadow-md" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-text-muted">
                      {feature.description}
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 bg-card/30 border border-slate-700/50 rounded-3xl"
              >
                <div className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                  {stat.number}
                </div>
                <div className="text-text-muted font-semibold uppercase tracking-wider text-sm">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-gradient-to-br from-card via-background to-slate-900 relative z-10 border-t border-slate-800">
        <div className="max-w-4xl mx-auto text-center relative z-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 drop-shadow-md">
              Ready to Start Your Journey?
            </h2>
            <p className="text-xl text-text-muted mb-10 max-w-2xl mx-auto">
              Join thousands of students who trust MindEase for their mental wellness.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="primary"
                size="lg"
                onClick={() => handleNavigate('/login')}
                className="px-10 py-4 text-lg"
              >
                Sign Up Now
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Landing;