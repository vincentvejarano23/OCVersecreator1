
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Character, DEFAULT_CHARACTER, SheetTheme, SheetLayout } from '../types'; 
import { CharacterSheet } from '../components/CharacterSheet';
import { Button } from '../components/ui/Button';
import { PATHS } from '../constants';

export const SharedSheetPage: React.FC = () => {
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  const sheetRef = useRef<HTMLDivElement>(null); 

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const data = params.get('data');

    if (data) {
      try {
        const binaryString = atob(data);
        const uint8Array = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          uint8Array[i] = binaryString.charCodeAt(i);
        }
        const decodedJson = new TextDecoder().decode(uint8Array);
        
        const parsedCharacter: Character = JSON.parse(decodedJson);
        
        if (parsedCharacter && parsedCharacter.identity && parsedCharacter.aesthetics && parsedCharacter.baseAttributes) {
           const completeCharacter: Character = {
            ...DEFAULT_CHARACTER,
            ...parsedCharacter,
            identity: { ...DEFAULT_CHARACTER.identity, ...parsedCharacter.identity },
            baseAttributes: { ...DEFAULT_CHARACTER.baseAttributes, ...parsedCharacter.baseAttributes },
            skills: { ...DEFAULT_CHARACTER.skills, ...parsedCharacter.skills },
            psychologicalTraits: { ...DEFAULT_CHARACTER.psychologicalTraits, ...parsedCharacter.psychologicalTraits },
            socialTraits: { ...DEFAULT_CHARACTER.socialTraits, ...parsedCharacter.socialTraits },
            beliefs: { ...DEFAULT_CHARACTER.beliefs, ...parsedCharacter.beliefs },
            priorities: { ...DEFAULT_CHARACTER.priorities, ...parsedCharacter.priorities },
            narrative: { ...DEFAULT_CHARACTER.narrative, ...parsedCharacter.narrative },
            aesthetics: { ...DEFAULT_CHARACTER.aesthetics, ...parsedCharacter.aesthetics }, // Ensures sheetLayout has a default
            comics: parsedCharacter.comics || [],
          };
          setCharacter(completeCharacter);
        } else {
          throw new Error("Datos del personaje incompletos o con formato incorrecto.");
        }
      } catch (e) {
        console.error("Error al decodificar o parsear datos del personaje:", e);
        let errorMessage = "No se pudo cargar la ficha del personaje. El enlace podría estar dañado o los datos ser inválidos.";
        if (e instanceof Error && e.message) {
          if (e.message.toLowerCase().includes("invalid character") && e.message.toLowerCase().includes("atob")) {
            errorMessage = "El formato del enlace es incorrecto (error de Base64).";
          } else if (e.message.toLowerCase().includes("json")) {
            errorMessage = "El formato de los datos del personaje en el enlace es incorrecto (error de JSON).";
          }
        }
        setError(errorMessage);
      }
    } else {
      setError("No se encontraron datos del personaje en el enlace.");
    }
  }, [location]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] p-8 text-center bg-gray-50 dark:bg-neutral-900">
        <div className="bg-white dark:bg-neutral-800 p-8 rounded-xl shadow-xl max-w-md w-full">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-red-500 dark:text-red-400 mb-6 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-3">Error al Cargar la Ficha</h1>
          <p className="text-neutral-600 dark:text-neutral-300 mb-8">{error}</p>
          <Button variant="primary" size="lg" asChild className="w-full transform hover:scale-105">
            <Link to={PATHS.CREATOR}>Volver al Creador</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] p-8 text-center bg-gray-50 dark:bg-neutral-900">
        <svg className="animate-spin h-12 w-12 text-indigo-600 dark:text-indigo-400 mb-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-neutral-700 dark:text-neutral-200 text-xl font-medium">Cargando ficha del personaje...</p>
        <p className="text-neutral-500 dark:text-neutral-400 text-sm">Un momento, por favor.</p>
      </div>
    );
  }
  
  const isSheetDark = character.aesthetics.sheetStyle === SheetTheme.Dark || character.aesthetics.sheetStyle === SheetTheme.Game;
  const isTabbedLayout = character.aesthetics.sheetLayout === 'tabs';
  const pageBg = isTabbedLayout 
    ? (isSheetDark ? 'bg-neutral-900' : 'bg-gray-100') // Specific BGs for tabbed view based on theme
    : (isSheetDark ? 'bg-neutral-900' : 'bg-gray-100'); // Poster view BGs

  return (
    <div className={`min-h-[calc(100vh-8rem)] py-10 px-4 sm:px-6 lg:px-8 ${pageBg}`}>
      <div className="max-w-4xl mx-auto">
        <div className={`shadow-xl rounded-lg p-6 mb-8 text-center sm:text-left ${isSheetDark ? 'bg-neutral-800' : 'bg-white'}`}>
          <h1 className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">
            Ficha de: <span style={{color: character.aesthetics.themeColor}}>{character.identity.name}</span>
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Estás viendo una ficha de personaje compartida desde OCVerse. 
            <Link to={PATHS.CREATOR} className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"> Crea la tuya aquí</Link>.
          </p>
        </div>
        <CharacterSheet character={character} sheetRef={sheetRef} />
         <div className="mt-10 text-center">
            <Button variant="primary" size="lg" asChild className="transform hover:scale-105">
                <Link to={PATHS.CREATOR}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Crear mi Propio Personaje
                </Link>
            </Button>
        </div>
      </div>
    </div>
  );
};
