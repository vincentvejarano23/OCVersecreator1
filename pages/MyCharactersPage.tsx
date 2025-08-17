
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Character, World } from '../types';
import { LOCAL_STORAGE_SAVED_CHARACTERS_KEY, LOCAL_STORAGE_USER_WORLDS_KEY, PREDEFINED_WORLDS, PATHS } from '../constants';
import { SavedCharacterCard } from '../components/SavedCharacterCard';
import { Button } from '../components/ui/Button';
import { Toast } from '../components/ui/Toast';

export const MyCharactersPage: React.FC = () => {
  const [savedCharacters, setSavedCharacters] = useState<Character[]>([]);
  const [worlds, setWorlds] = useState<Record<string, World>>({});
  const navigate = useNavigate();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('info');


  const loadData = useCallback(() => {
    try {
      const charactersRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
      const loadedCharacters = charactersRaw ? JSON.parse(charactersRaw) : [];
      setSavedCharacters(loadedCharacters);

      const userWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
      const userWorlds = userWorldsRaw ? JSON.parse(userWorldsRaw) : [];
      const allWorlds: World[] = [...PREDEFINED_WORLDS, ...userWorlds];
      const worldsMap = allWorlds.reduce((acc, world) => {
        acc[world.id] = world;
        return acc;
      }, {} as Record<string, World>);
      setWorlds(worldsMap);

    } catch (error) {
      console.error("Error cargando datos de localStorage:", error);
      setToastMessage("Error al cargar datos guardados.");
      setToastType("error");
    }
  }, []);

  useEffect(() => {
    loadData();
    // Add event listener for when characters are updated elsewhere (e.g., CreatorPage)
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === LOCAL_STORAGE_SAVED_CHARACTERS_KEY || event.key === LOCAL_STORAGE_USER_WORLDS_KEY) {
            loadData();
        }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadData]);

  const handleViewProfile = (characterToView: Character) => {
    navigate(`${PATHS.CHARACTER_PROFILE}/${characterToView.id}`, { state: { character: characterToView, isFromMyCharacters: true } });
  };

  const handleDeleteCharacter = (characterId: string) => {
    try {
      const charToDelete = savedCharacters.find(char => char.id === characterId);
      const updatedCharacters = savedCharacters.filter(char => char.id !== characterId);
      localStorage.setItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY, JSON.stringify(updatedCharacters));
      setSavedCharacters(updatedCharacters); 
      const deletedCharacterName = charToDelete?.identity.name || "El personaje";
      setToastMessage(`${deletedCharacterName} ha sido eliminado.`);
      setToastType("success");
    } catch (error) {
      console.error("Error eliminando personaje de localStorage:", error);
      setToastMessage("Error al eliminar el personaje.");
      setToastType("error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} type={toastType}/>
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 sm:text-5xl md:text-6xl">
          Mi Biblioteca de Personajes
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-neutral-600 dark:text-neutral-300">
          Administra y explora los personajes que has guardado en OCVerse.
        </p>
      </div>
      
      {savedCharacters.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-10">
          {savedCharacters.map(character => (
            <SavedCharacterCard 
              key={character.id} 
              character={character}
              worldName={worlds[character.worldId]?.name || "Mundo Desconocido"}
              onViewProfile={handleViewProfile} 
              onDelete={handleDeleteCharacter}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-neutral-800 rounded-xl shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-20 w-20 text-neutral-400 dark:text-neutral-500 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
             <path strokeLinecap="round" strokeLinejoin="round" d="M12 12h.01M4.93 4.93l.01.01M19.07 4.93l-.01.01M4.94 19.07l-.01-.01M19.07 19.07l.01-.01" />
          </svg>
          <h3 className="mt-5 text-2xl font-semibold text-neutral-800 dark:text-neutral-100">Tu Biblioteca está Esperando Historias</h3>
          <p className="mt-2 text-md text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
            Aún no has guardado ningún personaje. ¡Es hora de dar rienda suelta a tu imaginación y crear tu primer OC!
          </p>
          <div className="mt-10 w-full flex justify-center">
            <Button variant="primary" size="lg" className="transform hover:scale-105" onClick={() => navigate(PATHS.WORLD_SELECTION)}>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              Crear un Nuevo Personaje
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
