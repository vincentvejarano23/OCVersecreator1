
import React from 'react';
import { Character, SheetTheme } from '../types';
import { Button } from './ui/Button';

interface SavedCharacterCardProps {
  character: Character;
  worldName: string; 
  onViewProfile: (character: Character) => void; 
  onDelete: (characterId: string) => void;
}

const TagPillMini: React.FC<{ tag: string; themeColor: string; isDarkCard: boolean }> = ({ tag, themeColor, isDarkCard }) => (
  <span 
    className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap`}
    style={{ 
      backgroundColor: isDarkCard ? `${themeColor}20` : `${themeColor}15`, 
      color: isDarkCard ? `${themeColor}cc` : `${themeColor}dd`, 
      border: `1px solid ${isDarkCard ? `${themeColor}40` : `${themeColor}30`}`
    }}
  >
    #{tag}
  </span>
);


export const SavedCharacterCard: React.FC<SavedCharacterCardProps> = ({ character, worldName, onViewProfile, onDelete }) => {
  const { identity, aesthetics } = character;
  const themeColor = aesthetics.themeColor || '#6366f1';

  const isDarkCard = aesthetics.sheetStyle === SheetTheme.Dark || aesthetics.sheetStyle === SheetTheme.Game;
  const cardBgColor = isDarkCard ? 'bg-neutral-800' : 'bg-white';
  const nameColor = themeColor;
  const subtleTextColor = isDarkCard ? 'text-neutral-400' : 'text-neutral-500';
  const tagsToShow = identity.characterTags?.slice(0, 2) || [];


  return (
    <div 
      className={`relative rounded-xl shadow-lg overflow-hidden flex flex-col h-full group transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-[1.03] ${cardBgColor} border-2 border-transparent hover:border-indigo-500/50 dark:hover:border-indigo-500/70`}
      style={{ borderTopColor: themeColor, borderTopWidth: '4px' }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {aesthetics.imageUrl ? (
          <img 
              src={aesthetics.imageUrl} 
              alt={`Retrato de ${identity.name}`} 
              className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110" 
          />
        ) : (
          <div className={`w-full h-full flex items-center justify-center ${isDarkCard ? 'bg-neutral-700' : 'bg-neutral-200'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-16 w-16 ${subtleTextColor} opacity-60`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      <button
        onClick={() => onDelete(character.id)}
        className={`absolute top-3 right-3 p-1.5 rounded-full 
                    text-neutral-500 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-500 
                    bg-white/70 hover:bg-red-100/80 dark:bg-neutral-800/70 dark:hover:bg-neutral-700/90
                    backdrop-blur-sm shadow-md
                    focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-70 transition-all duration-150 ease-in-out opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0`}
        aria-label="Eliminar personaje"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>

      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-lg font-bold mb-0.5 truncate" style={{ color: nameColor }}>
          {identity.name || "Personaje Sin Nombre"}
        </h3>
        <p className={`text-xs ${subtleTextColor} mb-0.5 truncate font-medium`}>
          {identity.characterClass || "Clase Desconocida"}
        </p>
        <p className={`text-[11px] ${subtleTextColor} opacity-80 mb-1.5 truncate`}>
          Mundo: {worldName}
        </p>

        {tagsToShow.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2.5">
            {tagsToShow.map(tag => <TagPillMini key={tag} tag={tag} themeColor={themeColor} isDarkCard={isDarkCard} />)}
          </div>
        )}
        
        <div className="mt-auto pt-2">
          <Button 
            onClick={() => onViewProfile(character)} 
            variant="primary" 
            size="md"
            className="w-full flex items-center justify-center py-2.5 transform hover:scale-105"
            style={{backgroundColor: themeColor, color: character.aesthetics.sheetStyle === SheetTheme.Dark || character.aesthetics.sheetStyle === SheetTheme.Game ? '#FFFFFF' : '#000000'}}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Ver Perfil
          </Button>
        </div>
      </div>
    </div>
  );
};
