
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PATHS, LOCAL_STORAGE_USER_PROFILE_KEY } from '../constants';
import { UserProfile, DEFAULT_USER_PROFILE } from '../types';

const NavLink: React.FC<{ to: string; children: React.ReactNode; className?: string }> = ({ to, children, className = '' }) => {
  const location = useLocation();
  const isActive = location.pathname === to || 
                   (to === PATHS.PROFILE && location.pathname.startsWith(PATHS.PROFILE)) ||
                   (to === PATHS.WORLD_SELECTION && (location.pathname === PATHS.WORLD_SELECTION || location.pathname === PATHS.WORLD_CREATOR || location.pathname.startsWith(PATHS.WORLD_PROFILE) ));
  return (
    <Link
      to={to}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-150 ease-in-out
        ${isActive 
          ? 'bg-indigo-600 text-white shadow-sm' 
          : 'text-neutral-600 dark:text-neutral-300 hover:bg-indigo-50 dark:hover:bg-neutral-700 hover:text-indigo-700 dark:hover:text-white'
        } ${className}`}
    >
      {children}
    </Link>
  );
};

export const Navbar: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const profileRaw = localStorage.getItem(LOCAL_STORAGE_USER_PROFILE_KEY);
        if (profileRaw) {
          setUserProfile(JSON.parse(profileRaw));
        } else {
          setUserProfile(DEFAULT_USER_PROFILE);
        }
      } catch (e) {
        console.error("Error loading profile for navbar:", e);
        setUserProfile(DEFAULT_USER_PROFILE);
      }
    };

    handleStorageChange(); 
    window.addEventListener('storage', handleStorageChange);
    document.addEventListener('profileUpdated', handleStorageChange as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener('profileUpdated', handleStorageChange as EventListener);
    };
  }, []);


  const profileAvatarUrl = userProfile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.username)}&background=6366f1&size=32&color=fff&font-size=0.4&bold=true&rounded=true`;

  return (
    <nav className="bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to={PATHS.HOME} className="flex-shrink-0"> {/* Logo now points to new LandingPage */}
              <span className="text-2xl font-extrabold text-indigo-600">OCVerse</span>
              <span className="text-2xl font-normal text-neutral-700 dark:text-neutral-400">Creator</span>
            </Link>
          </div>
          <div className="hidden md:flex items-center space-x-2">
            <NavLink to={PATHS.WORLD_SELECTION}>Mundos</NavLink> {/* Mundos link points to dedicated world selection */}
            <NavLink to={PATHS.CREATOR}>Crear Personaje</NavLink>
            <NavLink to={PATHS.GALLERY}>Galería</NavLink>
            <NavLink to={PATHS.MY_CHARACTERS}>Mis Personajes</NavLink>
            <NavLink to={PATHS.PROFILE} className="hidden lg:inline-block">Mi Perfil</NavLink>
             <Link 
                to={PATHS.PROFILE} 
                className="p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 transition-colors"
                aria-label="Mi Perfil"
                title="Mi Perfil"
              >
              <img
                src={profileAvatarUrl}
                alt="Avatar de Usuario"
                className="w-8 h-8 rounded-full object-cover border border-neutral-300 dark:border-neutral-600"
              />
            </Link>
          </div>
          <div className="md:hidden flex items-center">
             <Link 
                to={PATHS.PROFILE} 
                className="p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 transition-colors"
                aria-label="Mi Perfil"
                title="Mi Perfil"
              >
              <img
                src={profileAvatarUrl}
                alt="Avatar de Usuario"
                className="w-8 h-8 rounded-full object-cover border border-neutral-300 dark:border-neutral-600"
              />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};
