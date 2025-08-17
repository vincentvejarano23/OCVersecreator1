
import React from 'react';
import { Comic } from '../types';

interface ComicCardProps {
  comic: Comic;
  themeColor: string; 
  isSheetDark: boolean; 
}

export const ComicCard: React.FC<ComicCardProps> = ({ comic, themeColor, isSheetDark }) => {
  const cardBgColor = isSheetDark ? 'bg-neutral-700 hover:bg-neutral-600/70' : 'bg-neutral-100 hover:bg-neutral-200/70';
  const textColor = isSheetDark ? 'text-neutral-300' : 'text-neutral-700';
  const titleColor = themeColor;
  const subtleTextColor = isSheetDark ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div 
      className={`rounded-lg shadow-md overflow-hidden flex flex-col h-full group transition-all duration-300 ease-in-out hover:shadow-xl hover:scale-[1.02] ${cardBgColor}`}
      style={{ borderLeft: `5px solid ${themeColor}` }}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        {comic.coverImageUrl ? (
          <img 
              src={comic.coverImageUrl} 
              alt={`Portada de ${comic.title}`} 
              className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110" 
          />
        ) : (
          <div className={`w-full h-full flex flex-col items-center justify-center p-4 ${isSheetDark ? 'bg-neutral-600' : 'bg-neutral-200'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-12 w-12 mb-2 ${subtleTextColor} opacity-70`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v11.494m0 0A7.5 7.5 0 0019.5 12H4.5A7.5 7.5 0 0012 17.747M12 6.253A7.5 7.5 0 014.5 12H19.5A7.5 7.5 0 0112 6.253z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            <span className={`text-xs text-center ${subtleTextColor}`}>Portada no disponible</span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h4 className="text-base font-semibold mb-1 truncate" style={{ color: titleColor }}>
          {comic.title}
        </h4>
        {comic.description && (
          <p className={`text-xs ${textColor} text-opacity-80 flex-grow leading-relaxed`}>
            {comic.description.substring(0, 80)}{comic.description.length > 80 ? '...' : ''}
          </p>
        )}
        {!comic.description && (
            <p className={`text-xs italic ${subtleTextColor} flex-grow`}>Sin descripción proporcionada.</p>
        )}
        {/* Future: Add view/edit actions here */}
         <div className="mt-auto pt-2 text-right">
             <span className="text-[10px] font-medium py-0.5 px-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" style={{backgroundColor: `${themeColor}30`, color: themeColor}}>Ver más</span>
        </div>
      </div>
    </div>
  );
};