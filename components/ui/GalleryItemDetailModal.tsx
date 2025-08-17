
import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { GalleryItem } from '../../types';

interface GalleryItemDetailModalProps {
  item: GalleryItem;
  onClose: () => void;
  onViewMore: (item: GalleryItem) => void;
}

const typeColors: Record<GalleryItem['type'], string> = {
  character: '#8b5cf6', // purple-500
  world: '#10b981',    // emerald-500
  comic: '#ec4899',    // pink-500
};

export const GalleryItemDetailModal: React.FC<GalleryItemDetailModalProps> = ({ item, onClose, onViewMore }) => {
  const themeColor = typeColors[item.type] || '#6366f1';

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <div className="flex items-center">
          <span className="mr-2 p-1.5 rounded-full" style={{ backgroundColor: `${themeColor}20` }}>
            {item.type === 'character' && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" style={{color: themeColor}} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
            {item.type === 'world' && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" style={{color: themeColor}} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h10a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.732 4.232l1.263 1.263m5.996 0l1.263-1.263M12 21V9.25m0 0A4.5 4.5 0 0012 4.5v0A4.5 4.5 0 0012 9.25m0 0h6.87M12 9.25H5.13M4.5 16.5A2.25 2.25 0 006.75 18.75h10.5A2.25 2.25 0 0019.5 16.5m-15 0A2.25 2.25 0 016.75 14.25h10.5A2.25 2.25 0 0119.5 16.5m-15 0H2.25m19.5 0H21.75" /></svg>}
            {item.type === 'comic' && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" style={{color: themeColor}} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v11.494m0 0A7.5 7.5 0 0019.5 12H4.5A7.5 7.5 0 0012 17.747M12 6.253A7.5 7.5 0 014.5 12H19.5A7.5 7.5 0 0112 6.253z" /></svg>}
          </span>
          {item.title}
        </div>
      }
      size="xl"
      footerContent={
        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose}>Cerrar</Button>
          {(item.type === 'character' || item.type === 'world') && (
            <Button variant="primary" onClick={() => onViewMore(item)} style={{backgroundColor: themeColor}}>
              Ver {item.type === 'character' ? 'Perfil Completo' : 'Lore del Mundo'}
            </Button>
          )}
        </div>
      }
    >
      <div className="flex flex-col md:flex-row gap-6">
        {item.imageUrl && (
          <div className="md:w-1/3 flex-shrink-0">
            <img 
              src={item.imageUrl} 
              alt={`Imagen de ${item.title}`} 
              className="w-full h-auto max-h-[400px] md:max-h-full object-contain rounded-lg border border-neutral-300 dark:border-neutral-700"
            />
          </div>
        )}
        <div className="flex-grow space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">Creador/Autor</h3>
            <p className="text-neutral-800 dark:text-neutral-100">{item.creator}</p>
          </div>
           {item.worldName && item.type === 'character' && (
             <div>
                <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">Mundo</h3>
                <p className="text-neutral-800 dark:text-neutral-100">{item.worldName}</p>
            </div>
          )}
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400">Descripción</h3>
            <p className="text-neutral-800 dark:text-neutral-100 whitespace-pre-wrap leading-relaxed text-sm">
              {item.description || "Sin descripción detallada."}
            </p>
          </div>
          {item.tags && item.tags.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">Etiquetas</h3>
              <div className="flex flex-wrap gap-2">
                {item.tags.map(tag => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: `${themeColor}20`, color: themeColor }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
