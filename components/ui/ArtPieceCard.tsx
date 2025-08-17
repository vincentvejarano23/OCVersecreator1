
import React from 'react';
import { ArtPiece } from '../../types';

interface ArtPieceCardProps {
  artPiece: ArtPiece;
  themeColor: string;
  isSheetDark: boolean;
  isEditable: boolean;
  onDelete: (artPieceId: string) => void;
}

export const ArtPieceCard: React.FC<ArtPieceCardProps> = ({ artPiece, themeColor, isSheetDark, isEditable, onDelete }) => {
  const cardBgColor = isSheetDark ? 'bg-neutral-700/80 hover:bg-neutral-600/90' : 'bg-neutral-100 hover:bg-neutral-200/90';
  const textColor = isSheetDark ? 'text-neutral-300' : 'text-neutral-700';
  const titleColor = themeColor;
  const subtleTextColor = isSheetDark ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div
      className={`relative rounded-lg shadow-md overflow-hidden flex flex-col h-full group transition-all duration-300 ease-in-out hover:shadow-xl ${cardBgColor}`}
      style={{ borderLeft: `5px solid ${themeColor}` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={artPiece.imageUrl}
          alt={artPiece.title || 'Artwork'}
          className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
        />
         {isEditable && (
             <button
                onClick={() => onDelete(artPiece.id)}
                className={`absolute top-2 right-2 p-1.5 rounded-full 
                            text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300
                            bg-white/60 hover:bg-red-100/70 dark:bg-neutral-800/60 dark:hover:bg-red-900/50
                            backdrop-blur-sm shadow-md
                            focus:outline-none focus:ring-1 focus:ring-red-500 focus:ring-opacity-70 transition-all duration-150 ease-in-out opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0`}
                aria-label="Eliminar obra de arte"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
         )}
      </div>
      {(artPiece.title || artPiece.description) && (
        <div className="p-3 flex flex-col flex-grow">
          {artPiece.title && (
            <h4 className="text-sm font-semibold mb-0.5 truncate" style={{ color: titleColor }}>
              {artPiece.title}
            </h4>
          )}
          {artPiece.description && (
            <p className={`text-xs ${textColor} text-opacity-80 flex-grow leading-relaxed`}>
              {artPiece.description.substring(0, 70)}{artPiece.description.length > 70 ? '...' : ''}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
