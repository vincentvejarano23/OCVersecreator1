
import React, { useState, useEffect } from 'react';
import { Character, SheetTheme, World } from '../types';
import { PREDEFINED_WORLDS, LOCAL_STORAGE_USER_WORLDS_KEY } from '../constants';

interface CharacterGalleryCardProps {
  character: Character;
  onClick: () => void; 
}

const TagPill: React.FC<{ tag: string; themeColor: string; isDarkCard: boolean }> = ({ tag, themeColor, isDarkCard }) => (
  <span 
    className={`text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap`}
    style={{ 
      backgroundColor: isDarkCard ? `${themeColor}25` : `${themeColor}20`, 
      color: isDarkCard ? themeColor : themeColor,
      border: `1px solid ${isDarkCard ? `${themeColor}50` : `${themeColor}40`}`
    }}
  >
    #{tag}
  </span>
);

export const CharacterGalleryCard: React.FC<CharacterGalleryCardProps> = ({ character, onClick }) => {
  const { identity, aesthetics, narrative, worldId } = character;
  const themeColor = aesthetics.themeColor || '#6366f1'; 
  const [worldName, setWorldName] = useState<string>("Mundo Desconocido");

  useEffect(() => {
    let foundWorld = PREDEFINED_WORLDS.find(w => w.id === worldId);
    if (!foundWorld) {
      const userWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
      if (userWorldsRaw) {
        try {
            foundWorld = (JSON.parse(userWorldsRaw) as World[]).find(w => w.id === worldId);
        } catch (e) {
            console.error("Error parsing user worlds in gallery card:", e);
        }
      }
    }
    if (foundWorld) {
      setWorldName(foundWorld.name);
    } else if (!worldId) { // If character somehow has no worldId
      setWorldName("Sin Mundo Asignado");
    }
  }, [worldId]);

  const isDarkCard = aesthetics.sheetStyle === SheetTheme.Dark || aesthetics.sheetStyle === SheetTheme.Game;
  const cardBgColor = isDarkCard ? 'bg-neutral-800' : 'bg-white';
  const textColor = isDarkCard ? 'text-neutral-300' : 'text-neutral-700';
  const nameColor = themeColor; 
  const subtleTextColor = isDarkCard ? 'text-neutral-400' : 'text-neutral-500';
  const borderColor = themeColor;

  const excerpt = (narrative.personality || narrative.backstory || 'Un personaje enigmático y lleno de misterios esperando ser descubiertos.').substring(0, 100) + '...';
  const tagsToShow = identity.characterTags?.slice(0, 3) || [];

  return (
    <div 
        className={`rounded-xl shadow-lg overflow-hidden transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-[1.03] flex flex-col h-full group ${cardBgColor} cursor-pointer border-2 border-transparent hover:border-indigo-500/50 dark:hover:border-indigo-500/70`}
        style={{ borderTopColor: borderColor, borderTopWidth: '4px' }}
        onClick={onClick} 
        role="button" 
        tabIndex={0} 
        onKeyPress={(e) => e.key === 'Enter' && onClick()} 
    >
      <div className="relative overflow-hidden aspect-[4/3]">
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
         <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-xl font-bold mb-0.5 truncate" style={{ color: nameColor }}>
          {identity.name || "Personaje Sin Nombre"}
        </h3>
        <p className={`text-xs ${subtleTextColor} mb-0.5 truncate font-medium`}>
          {identity.race || "Raza Desconocida"} - {identity.characterClass || "Clase Desconocida"}
        </p>
        <p className={`text-[11px] ${subtleTextColor} opacity-80 mb-1.5 truncate`}>
          Mundo: {worldName}
        </p>
        {identity.nickname && <p className={`text-xs italic ${subtleTextColor} opacity-80 mb-1.5 truncate`}>"{identity.nickname}"</p>}
        
        {tagsToShow.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2.5">
            {tagsToShow.map(tag => <TagPill key={tag} tag={tag} themeColor={themeColor} isDarkCard={isDarkCard} />)}
          </div>
        )}
        
        <p className={`text-sm ${textColor} ${tagsToShow.length > 0 ? 'mb-3' : 'mb-4'} flex-grow text-opacity-90 leading-relaxed`}>
          {excerpt}
        </p>
        
        <div className="mt-auto text-right">
            <span className={`text-xs font-medium py-1 px-2.5 rounded-full ${isDarkCard ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-700'}`}>
                Ver Perfil &rarr;
            </span>
        </div>
      </div>
    </div>
  );
};
