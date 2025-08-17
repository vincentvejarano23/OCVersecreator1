
import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { Comic } from '../types'; 
import { Button } from '../components/ui/Button';
import { PATHS } from '../constants';

const DEFAULT_COMIC_THEME_COLOR = '#ec4899'; // Default pink for comics

export const ComicProfilePage: React.FC = () => {
  const { comicId } = useParams<{ comicId: string }>();
  const location = useLocation();
  const navigate = useNavigate(); // Initialize useNavigate
  const [comic, setComic] = useState<Comic | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    let foundComic: Comic | undefined | null = null;

    if (location.state && (location.state as any).comic) {
      foundComic = (location.state as any).comic as Comic;
    } else if (comicId) {
      // Here you would typically fetch from a backend or global state.
      // For this example, we'll assume it might come from route state or not be found.
      // If you had a global comic store or localStorage for comics, you'd check here.
      // For now, if not in state, we'll assume not found for simplicity.
      console.warn(`ComicProfilePage: Comic with ID "${comicId}" not found directly in state. Fetching logic not implemented for this example.`);
    }

    if (foundComic) {
      setComic(foundComic);
    } else {
      setError(`Cómic con ID "${comicId}" no encontrado o no proporcionado.`);
    }
    setIsLoading(false);
  }, [comicId, location.state]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] p-8">
        <p className="text-xl text-neutral-600 dark:text-neutral-300">Cargando perfil del cómic...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] p-8 text-center">
        <div className="bg-white dark:bg-neutral-800 p-8 rounded-xl shadow-xl max-w-md w-full">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-red-500 dark:text-red-400 mb-6 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 mb-3">Error al Cargar el Cómic</h1>
          <p className="text-neutral-600 dark:text-neutral-300 mb-8">{error}</p>
          <Button variant="primary" size="lg" asChild className="w-full">
            <Link to={PATHS.GALLERY}>Volver a la Galería</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!comic) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] p-8">
        <p className="text-xl text-neutral-600 dark:text-neutral-300">Cómic no encontrado.</p>
      </div>
    );
  }
  
  // For now, let's assume a light theme for comic profiles, can be made dynamic later
  const isPageDark = false; 
  const pageBgClass = isPageDark ? 'bg-neutral-900' : 'bg-gray-100';
  const cardBgClass = isPageDark ? 'bg-neutral-800' : 'bg-white';
  const contentTextColorClass = isPageDark ? 'text-neutral-200' : 'text-neutral-800';
  const titleColor = DEFAULT_COMIC_THEME_COLOR;


  return (
    <div className={`min-h-screen ${pageBgClass} ${isPageDark ? 'dark' : ''} py-10 transition-colors duration-300`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8 p-6 rounded-xl shadow-xl" style={{ backgroundColor: isPageDark ? '#1f2937' : '#f9fafb', borderBottom: `4px solid ${titleColor}`}}>
          <h1 className="text-3xl md:text-4xl font-extrabold" style={{ color: titleColor }}>{comic.title}</h1>
        </header>

        <div className={`p-6 md:p-8 rounded-xl shadow-xl ${cardBgClass}`}>
            {comic.coverImageUrl && (
                 <div className="mb-8 flex justify-center">
                    <img 
                        src={comic.coverImageUrl} 
                        alt={`Portada de ${comic.title}`} 
                        className="max-w-xs w-full h-auto object-contain rounded-lg shadow-lg border-2"
                        style={{ borderColor: titleColor }}
                    />
                </div>
            )}
             {!comic.coverImageUrl && (
                 <div className="mb-8 flex justify-center">
                    <div 
                        className="w-64 h-80 bg-neutral-200 dark:bg-neutral-700 rounded-lg shadow-lg border-2 flex flex-col items-center justify-center text-neutral-500 dark:text-neutral-400"
                        style={{ borderColor: titleColor }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v11.494m0 0A7.5 7.5 0 0019.5 12H4.5A7.5 7.5 0 0012 17.747M12 6.253A7.5 7.5 0 014.5 12H19.5A7.5 7.5 0 0112 6.253z" /></svg>
                        <p className="text-sm">Portada no disponible</p>
                    </div>
                </div>
            )}

            {comic.description && (
                <div className="mb-6">
                    <h2 className="text-xl font-semibold mb-2" style={{ color: titleColor }}>Descripción</h2>
                    <p className={`${contentTextColorClass} whitespace-pre-wrap leading-relaxed`}>
                        {comic.description}
                    </p>
                </div>
            )}
             {!comic.description && (
                <p className={`italic ${isPageDark ? 'text-neutral-400' : 'text-neutral-500'} my-6 text-center`}>No hay descripción disponible para este cómic.</p>
            )}
        </div>

        <div className="mt-12 text-center">
            <Button onClick={() => navigate(PATHS.GALLERY)} variant="secondary" size="lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                Volver a la Galería
            </Button>
        </div>

      </div>
    </div>
  );
};
