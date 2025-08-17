
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { World, Character } from '../types';
import { PREDEFINED_WORLDS, LOCAL_STORAGE_USER_WORLDS_KEY, LOCAL_STORAGE_SAVED_CHARACTERS_KEY, PATHS } from '../constants';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Toast } from '../components/ui/Toast';

const WorldCardDisplay: React.FC<{ world: World; characterCount: number; onSelect: () => void; onViewLore: () => void; isUserCreated?: boolean }> = 
  ({ world, characterCount, onSelect, onViewLore, isUserCreated = false }) => {
  
  const isDarkIsh = world.universeType.toLowerCase().includes("dark") || 
                    world.universeType.toLowerCase().includes("cyberpunk") ||
                    world.universeType.toLowerCase().includes("post-apocalíptico") ||
                    world.name === "Arkherion";

  const themeColor = world.isPredefined 
    ? (world.name === "Arkherion" ? '#a855f7' : '#3b82f6') // Purple for Arkherion, Blue for Earth
    : (isDarkIsh ? '#be185d' : '#10b981'); // Pink for dark user worlds, Green for others

  const cardBgClass = isUserCreated 
    ? (isDarkIsh ? 'bg-neutral-800' : 'bg-white') 
    : (world.name === "Arkherion" ? 'bg-neutral-800' : 'bg-white');
  
  const textColorClass = isUserCreated
    ? (isDarkIsh ? 'text-neutral-300' : 'text-neutral-700')
    : (world.name === "Arkherion" ? 'text-neutral-300' : 'text-neutral-700');

  const subtleTextColorClass = isUserCreated
    ? (isDarkIsh ? 'text-neutral-400' : 'text-neutral-500')
    : (world.name === "Arkherion" ? 'text-neutral-400' : 'text-neutral-500');


  return (
    <Card 
      darkMode={isUserCreated ? isDarkIsh : (world.name === "Arkherion")} 
      className={`flex flex-col h-full hover:shadow-xl transition-shadow duration-200 border-2 border-transparent hover:border-indigo-500/50 dark:hover:border-indigo-400/60 ${cardBgClass}`}
      style={{borderColor: themeColor, borderTopWidth: '4px'}}
    >
      <div className="p-5 flex-grow">
        <h3 className="text-xl font-bold mb-1 truncate" style={{ color: themeColor }}>
          {world.name}
        </h3>
        <p className={`text-xs uppercase font-semibold tracking-wider mb-2 ${subtleTextColorClass}`}>
          {world.universeType}
        </p>
        <div className={`space-y-1 text-sm mb-3 ${textColorClass}`}>
          <p><strong className="font-medium" style={{color: themeColor, opacity: 0.8}}>Tecnología:</strong> {world.technologyLevel}</p>
          <p><strong className="font-medium" style={{color: themeColor, opacity: 0.8}}>Magia:</strong> {world.magicLevel}</p>
        </div>
        <p className={`text-xs ${subtleTextColorClass} mb-3 min-h-[30px] line-clamp-2`}>
          {world.isPredefined ? world.predominantReligions : world.originStory}
        </p>
        <p className={`text-xs font-medium`} style={{color: themeColor}}>
          {characterCount} {characterCount === 1 ? 'personaje asociado' : 'personajes asociados'}
        </p>
      </div>
      <div className="p-4 border-t mt-auto flex gap-2 justify-end bg-opacity-50 dark:border-neutral-700/70">
        <Button onClick={onViewLore} variant="secondary" size="sm">Ver Lore</Button>
        <Button onClick={onSelect} variant="primary" size="sm" style={{backgroundColor: themeColor, color: isDarkIsh || world.name === "Arkherion" ? 'white' : 'black'}}>Elegir Mundo</Button>
      </div>
    </Card>
  );
};


export const WorldSelectionPage: React.FC = () => {
  const [userWorlds, setUserWorlds] = useState<World[]>([]);
  const [allCharacters, setAllCharacters] = useState<Character[]>([]);
  const [activeTab, setActiveTab] = useState<'predefined' | 'user'>('predefined');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadData = useCallback(() => {
    try {
      const storedUserWorlds = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
      if (storedUserWorlds) {
        setUserWorlds(JSON.parse(storedUserWorlds));
      }
      const storedCharacters = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
      if (storedCharacters) {
        setAllCharacters(JSON.parse(storedCharacters));
      }
    } catch (error) {
      console.error("Error loading data from localStorage:", error);
      setToastMessage("Error al cargar datos locales.");
    }
  }, []);

  useEffect(() => {
    loadData();
     // Listener for storage changes from other tabs/windows (optional but good practice)
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === LOCAL_STORAGE_USER_WORLDS_KEY || event.key === LOCAL_STORAGE_SAVED_CHARACTERS_KEY) {
            loadData();
        }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadData]);

  const getCharacterCountForWorld = (worldId: string): number => {
    return allCharacters.filter(char => char.worldId === worldId).length;
  };

  const handleSelectWorld = (worldId: string) => {
    navigate(PATHS.CREATOR, { state: { worldId } });
  };

  const handleViewWorldLore = (worldId: string) => {
    navigate(`${PATHS.WORLD_PROFILE}/${worldId}`);
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} type="error" />
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 sm:text-5xl md:text-6xl">
          Elige o Crea un Mundo
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-neutral-600 dark:text-neutral-300">
          Todo gran personaje necesita un mundo al que pertenecer. Selecciona uno existente o forja el tuyo.
        </p>
      </div>

      <div className="mb-8 flex justify-center border-b border-neutral-300 dark:border-neutral-700">
        <button
          onClick={() => setActiveTab('predefined')}
          className={`py-3 px-6 font-semibold text-sm transition-colors focus:outline-none 
            ${activeTab === 'predefined' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-neutral-500 hover:text-indigo-600 dark:text-neutral-400 dark:hover:text-indigo-400'}`}
        >
          Mundos Predeterminados ({PREDEFINED_WORLDS.length})
        </button>
        <button
          onClick={() => setActiveTab('user')}
          className={`py-3 px-6 font-semibold text-sm transition-colors focus:outline-none 
            ${activeTab === 'user' ? 'border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'text-neutral-500 hover:text-indigo-600 dark:text-neutral-400 dark:hover:text-indigo-400'}`}
        >
          Mis Mundos ({userWorlds.length})
        </button>
      </div>

      {activeTab === 'predefined' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PREDEFINED_WORLDS.map(world => (
            <WorldCardDisplay
              key={world.id}
              world={world}
              characterCount={getCharacterCountForWorld(world.id)}
              onSelect={() => handleSelectWorld(world.id)}
              onViewLore={() => handleViewWorldLore(world.id)}
              isUserCreated={false}
            />
          ))}
        </div>
      )}

      {activeTab === 'user' && (
        <>
          {userWorlds.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {userWorlds.map(world => (
                <WorldCardDisplay
                  key={world.id}
                  world={world}
                  characterCount={getCharacterCountForWorld(world.id)}
                  onSelect={() => handleSelectWorld(world.id)}
                  onViewLore={() => handleViewWorldLore(world.id)}
                  isUserCreated={true}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-neutral-800 rounded-xl shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-20 w-20 text-neutral-400 dark:text-neutral-500 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h10a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.732 4.232l1.263 1.263m5.996 0l1.263-1.263M12 21V9.25m0 0A4.5 4.5 0 0012 4.5v0A4.5 4.5 0 0012 9.25m0 0h6.87M12 9.25H5.13M4.5 16.5A2.25 2.25 0 006.75 18.75h10.5A2.25 2.25 0 0019.5 16.5m-15 0A2.25 2.25 0 016.75 14.25h10.5A2.25 2.25 0 0119.5 16.5m-15 0H2.25m19.5 0H21.75" />
              </svg>
              <h3 className="mt-5 text-2xl font-semibold text-neutral-800 dark:text-neutral-100">Aún no has Creado Mundos</h3>
              <p className="mt-2 text-md text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
                Tu imaginación es el límite. ¡Comienza a forjar universos para tus personajes!
              </p>
            </div>
          )}
        </>
      )}
      
      <div className="mt-16 text-center">
        <Button onClick={() => navigate(PATHS.WORLD_CREATOR)} variant="primary" size="lg" className="transform hover:scale-105">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1.5A4.5 4.5 0 017.5 15h9a4.5 4.5 0 014.5 4.5V21H15zm0-16.485a4.002 4.002 0 00-4.473 3.582A4.002 4.002 0 0015 4.515V2.253a2.25 2.25 0 00-2.25-2.25H11.25a2.25 2.25 0 00-2.25 2.25v2.262c0 .601.114 1.187.327 1.738C10.13 8.356 11.233 9.75 12.75 9.75c1.657 0 3-1.343 3-3V4.515zm-1.047-1.11A4 4 0 0012.75 3a4 4 0 00-1.203.155" />
          </svg>
          Crear Nuevo Mundo
        </Button>
      </div>
    </div>
  );
};
