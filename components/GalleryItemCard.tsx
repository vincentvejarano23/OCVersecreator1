
import React from 'react';
import { GalleryItem } from '../types';
import { Card } from './ui/Card'; // Assuming Card component exists

interface GalleryItemCardProps {
  item: GalleryItem;
  onClick: () => void;
}

const typeColors: Record<GalleryItem['type'], string> = {
  character: '#8b5cf6', // purple-500
  world: '#10b981',    // emerald-500
  comic: '#ec4899',    // pink-500
};

export const GalleryItemCard: React.FC<GalleryItemCardProps> = ({ item, onClick }) => {
  const themeColor = typeColors[item.type] || '#6366f1'; // default indigo-500
  const isDarkCard = true; // Gallery uses dark theme primarily

  return (
    <Card
      darkMode={isDarkCard}
      className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-[1.03] group cursor-pointer"
      style={{ borderTop: `4px solid ${themeColor}` }}
      onClick={onClick}
      // Add ARIA attributes for accessibility
      role="button"
      tabIndex={0}
      aria-label={`Ver detalles de ${item.title}`}
      onKeyPress={(e) => e.key === 'Enter' && onClick()}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={`Imagen de ${item.title}`}
            className="w-full h-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className={`w-full h-full flex items-center justify-center ${isDarkCard ? 'bg-neutral-700' : 'bg-neutral-200'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-16 w-16 ${isDarkCard ? 'text-neutral-500' : 'text-neutral-400'} opacity-60`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              {item.type === 'character' && <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />}
              {item.type === 'world' && <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h10a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.732 4.232l1.263 1.263m5.996 0l1.263-1.263M12 21V9.25m0 0A4.5 4.5 0 0012 4.5v0A4.5 4.5 0 0012 9.25m0 0h6.87M12 9.25H5.13M4.5 16.5A2.25 2.25 0 006.75 18.75h10.5A2.25 2.25 0 0019.5 16.5m-15 0A2.25 2.25 0 016.75 14.25h10.5A2.25 2.25 0 0119.5 16.5m-15 0H2.25m19.5 0H21.75" />}
              {item.type === 'comic' && <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v11.494m0 0A7.5 7.5 0 0019.5 12H4.5A7.5 7.5 0 0012 17.747M12 6.253A7.5 7.5 0 014.5 12H19.5A7.5 7.5 0 0112 6.253z" />}
            </svg>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-md font-semibold truncate mb-0.5" style={{ color: themeColor }}>
          {item.title}
        </h3>
        <p className={`text-xs ${isDarkCard ? 'text-neutral-400' : 'text-neutral-500'} mb-1 truncate`}>
          Por: {item.creator}
        </p>
        <p className={`text-xs ${isDarkCard ? 'text-neutral-300' : 'text-neutral-600'} text-opacity-80 line-clamp-2 mb-2 leading-relaxed min-h-[2.25rem]`}>
          {item.description}
        </p>
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {item.tags.slice(0, 2).map(tag => (
              <span
                key={tag}
                className="text-[9px] font-medium px-1.5 py-0.5 rounded-full"
                style={{ backgroundColor: `${themeColor}25`, color: themeColor, border: `1px solid ${themeColor}50` }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
