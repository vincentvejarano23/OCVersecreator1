
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, NavigateFunction } from 'react-router-dom';
import { World, Character, DEFAULT_WORLD } from '../types';
import { PREDEFINED_WORLDS, LOCAL_STORAGE_USER_WORLDS_KEY, LOCAL_STORAGE_SAVED_CHARACTERS_KEY, PATHS, DEFAULT_THEME_COLOR } from '../constants';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Toast } from '../components/ui/Toast';

declare var html2canvas: any;
declare global {
  interface Window {
    jspdf: any;
  }
}

interface DetailItemProps {
  label: string;
  value: string | string[] | number | undefined | boolean;
  isList?: boolean;
  isBoolean?: boolean;
  isCardDark: boolean; 
  titleColor?: string; // For consistency if needed, but label usually takes theme color
}

const DetailItem: React.FC<DetailItemProps> = ({ label, value, isList, isBoolean, isCardDark, titleColor }) => {
  if (value === undefined || value === null || (isList && Array.isArray(value) && value.length === 0) || (typeof value === 'string' && !value.trim() && !isBoolean)) {
    if (!isBoolean) return null;
  }
  
  let displayValue = value;
  if (isBoolean) {
    displayValue = value ? "Sí" : "No";
  }

  const textColorClass = isCardDark ? 'text-neutral-200' : 'text-neutral-800';
  const labelColorStyle = titleColor ? { color: titleColor } : { color: isCardDark ? '#a5b4fc' : '#4f46e5' }; // Default indigo-400 dark / indigo-600 light

  return (
    <div className="mb-3">
      <h4 className="text-sm font-semibold mb-0.5" style={labelColorStyle}>{label}</h4>
      {isList && Array.isArray(displayValue) ? (
        <ul className={`list-disc list-inside pl-1 ${textColorClass} text-sm space-y-0.5`}>
          {displayValue.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
      ) : (
        <p className={`${textColorClass} text-sm whitespace-pre-wrap leading-relaxed`}>{String(displayValue)}</p>
      )}
    </div>
  );
};

const MiniCharacterLinkCard = ({ character, worldProfileTitleColor }: { character: Character; worldProfileTitleColor: string }): JSX.Element => {
    const charThemeColor = character.aesthetics.themeColor || worldProfileTitleColor; // Fallback to world title color
    return (
        <Link 
            to={`${PATHS.CHARACTER_PROFILE}/${character.id}`} 
            state={{ character }} 
            className="block p-3 bg-white dark:bg-neutral-700/60 rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 ease-in-out hover:scale-[1.02]"
            style={{borderColor: charThemeColor, borderLeftWidth: '4px'}}
        >
            <div className="flex items-center space-x-3">
                 {character.aesthetics.imageUrl ? (
                    <img src={character.aesthetics.imageUrl} alt={character.identity.name} className="w-10 h-10 rounded-md object-cover flex-shrink-0 border border-neutral-300 dark:border-neutral-600"/>
                ) : (
                    <div className="w-10 h-10 rounded-md bg-neutral-300 dark:bg-neutral-600 flex items-center justify-center text-neutral-500 dark:text-neutral-400 text-md font-bold flex-shrink-0 border border-neutral-400 dark:border-neutral-500"
                         style={{borderColor: charThemeColor, color: charThemeColor}}
                    >
                        {character.identity.name.substring(0,1).toUpperCase()}
                    </div>
                )}
                <div>
                    <h4 className="text-sm font-semibold truncate" style={{color: charThemeColor}}>{character.identity.name}</h4>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{character.identity.race} - {character.identity.characterClass}</p>
                </div>
            </div>
        </Link>
    );
};

export const WorldProfilePage: React.FC = () => {
  const { worldId } = useParams<{ worldId: string }>();
  const [world, setWorld] = useState<World | null>(null);
  const [associatedCharacters, setAssociatedCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const navigate: NavigateFunction = useNavigate();
  const profileContentRef = useRef<HTMLDivElement>(null);
  const [isTakingScreenshot, setIsTakingScreenshot] = useState(false);
  const [currentLandscapeIndex, setCurrentLandscapeIndex] = useState(0);


  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage(message);
  };

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    let foundWorld: World | undefined | null = null;

    if (worldId) {
      foundWorld = PREDEFINED_WORLDS.find(w => w.id === worldId);
      if (!foundWorld) {
        try {
          const storedUserWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
          if (storedUserWorldsRaw) {
            const userWorlds: World[] = JSON.parse(storedUserWorldsRaw);
            foundWorld = userWorlds.find(w => w.id === worldId);
          }
        } catch (e) {
          console.error("Error reading user worlds from localStorage:", e);
          setError("Error al cargar los datos del mundo del usuario.");
        }
      }
    }

    if (foundWorld) {
      const worldWithDefaults: World = { 
        ...DEFAULT_WORLD, 
        landscapeImageUrls: [], 
        keyNationsOrPowers: [],
        profileTheme: foundWorld.profileTheme || 'light',
        profileTitleColor: foundWorld.profileTitleColor || DEFAULT_THEME_COLOR,
         ...foundWorld 
      };
      setWorld(worldWithDefaults); 
      try {
        const storedCharactersRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
        if (storedCharactersRaw) {
          const allCharacters: Character[] = JSON.parse(storedCharactersRaw);
          setAssociatedCharacters(allCharacters.filter(char => char.worldId === worldId));
        }
      } catch (e) { console.error("Error reading characters from localStorage:", e); }
    } else {
      setError(`Mundo con ID "${worldId}" no encontrado.`);
    }
    setIsLoading(false);
  }, [worldId]);

  const handleDeleteWorld = () => {
    if (!world || world.isPredefined) {
        showToast("Los mundos predefinidos no se pueden eliminar.", "error");
        return;
    }
    if (associatedCharacters.length > 0) {
        if (!window.confirm(`Este mundo tiene ${associatedCharacters.length} personajes asociados. ¿Estás seguro de que quieres eliminarlo? Los personajes no serán eliminados pero quedarán sin mundo.`)) {
            return;
        }
    } else {
        if (!window.confirm(`¿Estás seguro de que quieres eliminar el mundo "${world.name}"? Esta acción no se puede deshacer.`)) {
            return;
        }
    }

    try {
        const storedUserWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
        let userWorlds: World[] = storedUserWorldsRaw ? JSON.parse(storedUserWorldsRaw) : [];
        userWorlds = userWorlds.filter(w => w.id !== world.id);
        localStorage.setItem(LOCAL_STORAGE_USER_WORLDS_KEY, JSON.stringify(userWorlds));
        
        showToast(`Mundo "${world.name}" eliminado con éxito.`, "success");
        setTimeout(() => navigate(PATHS.WORLD_SELECTION), 1500);
    } catch (e) {
        console.error("Error deleting world from localStorage:", e);
        showToast("Error al eliminar el mundo.", "error");
    }
  };
  
  const handleTakeProfileScreenshot = async () => {
    if (typeof html2canvas === 'undefined' || !profileContentRef.current || !world) {
      showToast("Error: Dependencias no cargadas o perfil no disponible.", "error");
      return;
    }
    setIsTakingScreenshot(true);
    const targetElement = profileContentRef.current;
    const pageIsDark = world.profileTheme === 'dark';

    try {
      const canvas = await html2canvas(targetElement, {
        scale: window.devicePixelRatio * 1.5,
        useCORS: true,
        backgroundColor: pageIsDark ? '#18181b' : '#f9fafb', // neutral-900 or gray-50
        logging: false,
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.scrollWidth, // Use scrollWidth for full width
        windowHeight: document.documentElement.scrollHeight, // Use scrollHeight for full height
      });
      const imageDataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imageDataUrl;
      link.download = `${world.name?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'mundo'}_perfil_ocverse.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Captura del perfil guardada.", "success");
    } catch (err: any) {
      console.error("Error al tomar la captura de pantalla del perfil:", err);
      showToast(`Error al tomar captura: ${err.message}`, "error");
    } finally {
      setIsTakingScreenshot(false);
    }
  };

  const handleDownloadProfilePdf = async () => {
    if (typeof html2canvas === 'undefined' || typeof window.jspdf === 'undefined' || !profileContentRef.current || !world) {
      showToast("Error: Dependencias no cargadas o perfil no disponible.", "error");
      return;
    }
    setIsTakingScreenshot(true); // Use same loading state
    const targetElement = profileContentRef.current;
    const pageIsDark = world.profileTheme === 'dark';

    try {
      const canvas = await html2canvas(targetElement, {
        scale: window.devicePixelRatio * 2, // Higher scale for PDF
        useCORS: true,
        backgroundColor: pageIsDark ? '#18181b' : '#ffffff', // PDF usually better with white BG if not dark theme
        logging: false,
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
        letterRendering: true,
      });
      
      const { jsPDF } = window.jspdf;
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'l' : 'p',
        unit: 'pt',
        format: [canvas.width * 0.75, canvas.height * 0.75] // Scale to points
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width * 0.75, canvas.height * 0.75);
      pdf.save(`${world.name?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'mundo'}_perfil_ocverse.pdf`);
      showToast("Perfil descargado como PDF.", "success");
    } catch (err: any) {
      console.error("Error al generar PDF del perfil:", err);
      showToast(`Error al generar PDF: ${err.message}`, "error");
    } finally {
      setIsTakingScreenshot(false);
    }
  };


  if (isLoading) { return <div className="flex items-center justify-center min-h-screen"><p>Cargando...</p></div>; }
  if (error) {  return <div className="flex items-center justify-center min-h-screen"><p>{error}</p></div>; }
  if (!world) return <div className="flex items-center justify-center min-h-screen"><p>Mundo no encontrado.</p></div>;

  const effectiveProfileTheme = world.profileTheme || 'light';
  const effectiveTitleColor = world.profileTitleColor || DEFAULT_THEME_COLOR;
  const isPageDark = effectiveProfileTheme === 'dark';
  const pageBgClass = isPageDark ? 'bg-neutral-900' : 'bg-gray-100';
  const cardBgClass = isPageDark ? 'bg-neutral-800' : 'bg-white';
  const contentTextColorClass = isPageDark ? 'text-neutral-200' : 'text-neutral-800';
  
  const hasLandscapes = world.landscapeImageUrls && world.landscapeImageUrls.length > 0;

  return (
    <div className={`min-h-screen ${pageBgClass} ${isPageDark ? 'dark' : ''} py-10 transition-colors duration-300`} ref={profileContentRef}>
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} type={toastMessage?.includes("Error") ? "error" : "success"} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-8 p-6 rounded-xl shadow-xl" style={{ backgroundColor: isPageDark ? '#1f2937' : '#f9fafb', borderBottom: `4px solid ${effectiveTitleColor}`}}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold" style={{ color: effectiveTitleColor }}>{world.name}</h1>
              <p className={`text-md mt-1 font-medium ${isPageDark ? 'text-neutral-300' : 'text-neutral-600'}`}>{world.universeType}</p>
            </div>
            <div className="flex-shrink-0 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {!world.isPredefined && (<Button onClick={() => { navigate(PATHS.WORLD_CREATOR, { state: { worldToEdit: world } });}} variant="secondary" size="md" className="w-full sm:w-auto"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>Editar Mundo</Button>)}
               <Button onClick={() => {navigate(PATHS.CREATOR, { state: { worldId: world.id } });}} variant="primary" size="md" style={{backgroundColor: effectiveTitleColor, color: isPageDark ? 'white' : (effectiveTitleColor === '#ffffff' || effectiveTitleColor === '#FFFFFF' ? 'black' : 'white') }} className="w-full sm:w-auto"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>Crear Personaje Aquí</Button>
            </div>
          </div>
           <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Button onClick={handleTakeProfileScreenshot} variant="ghost" size="sm" disabled={isTakingScreenshot}>
                {isTakingScreenshot ? 'Capturando...' : 'Capturar PNG'}
              </Button>
              <Button onClick={handleDownloadProfilePdf} variant="ghost" size="sm" disabled={isTakingScreenshot}>
                {isTakingScreenshot ? 'Descargando...' : 'Descargar PDF'}
              </Button>
            </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {world.planetIllustrationUrl && (
              <Card darkMode={isPageDark} className={`overflow-hidden shadow-lg ${cardBgClass}`}>
                <img src={world.planetIllustrationUrl} alt={`Ilustración de ${world.name} desde el espacio`} className="w-full h-auto max-h-[400px] object-contain md:object-cover rounded-t-lg" />
                <div className={`p-3 ${isPageDark ? 'bg-neutral-700/50' : 'bg-neutral-100'} rounded-b-lg`}><p className={`text-xs text-center ${isPageDark ? 'text-neutral-400' : 'text-neutral-500'} italic`}>Ilustración del planeta {world.name}</p></div>
              </Card>
            )}
            {world.mapImageUrl && (
              <Card darkMode={isPageDark} className={`overflow-hidden shadow-lg ${cardBgClass}`}>
                <img src={world.mapImageUrl} alt={`Mapa de ${world.name}`} className="w-full h-auto max-h-[500px] object-contain md:object-cover rounded-t-lg" />
                <div className={`p-3 ${isPageDark ? 'bg-neutral-700/50' : 'bg-neutral-100'} rounded-b-lg`}><p className={`text-xs text-center ${isPageDark ? 'text-neutral-400' : 'text-neutral-500'} italic`}>Mapa ilustrativo de {world.name}</p></div>
              </Card>
            )}
            {hasLandscapes && (
                <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
                    <h3 className="text-xl font-bold mb-4" style={{color: effectiveTitleColor}}>Paisajes Característicos</h3>
                    <div className="relative">
                        <img 
                            src={world.landscapeImageUrls![currentLandscapeIndex]} 
                            alt={`Paisaje de ${world.name} ${currentLandscapeIndex + 1}`} 
                            className="w-full h-64 sm:h-80 md:h-96 object-cover rounded-lg shadow-md border border-neutral-300 dark:border-neutral-600"
                        />
                        {world.landscapeImageUrls!.length > 1 && (
                            <>
                                <Button 
                                    variant='secondary' isIconOnly size='sm'
                                    className="absolute left-2 top-1/2 -translate-y-1/2 !p-2 bg-black/40 hover:bg-black/60 text-white rounded-full"
                                    onClick={() => setCurrentLandscapeIndex(prev => (prev - 1 + world.landscapeImageUrls!.length) % world.landscapeImageUrls!.length)}
                                    aria-label="Paisaje anterior"
                                >
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                                </Button>
                                <Button 
                                    variant='secondary' isIconOnly size='sm'
                                    className="absolute right-2 top-1/2 -translate-y-1/2 !p-2 bg-black/40 hover:bg-black/60 text-white rounded-full"
                                    onClick={() => setCurrentLandscapeIndex(prev => (prev + 1) % world.landscapeImageUrls!.length)}
                                    aria-label="Siguiente paisaje"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                                </Button>
                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-2.5 py-1 rounded-full">
                                    {currentLandscapeIndex + 1} / {world.landscapeImageUrls!.length}
                                </div>
                            </>
                        )}
                    </div>
                </Card>
            )}
            <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
              <h3 className="text-xl font-bold mb-4" style={{ color: effectiveTitleColor }}>Historia de Origen</h3>
              <p className={`${contentTextColorClass} whitespace-pre-wrap leading-relaxed`}>{world.originStory || "No se ha proporcionado una historia de origen para este mundo."}</p>
            </Card>
             <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
                <h3 className="text-xl font-bold mb-4" style={{ color: effectiveTitleColor }}>Detalles Adicionales</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-4">
                    <DetailItem label="Conflictos Históricos Clave" value={world.keyHistoricalConflicts} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
                    <DetailItem label="Religiones/Cultos" value={world.predominantReligions} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
                    <DetailItem label="Mundo Público" value={world.isPublic} isBoolean isCardDark={isPageDark} titleColor={effectiveTitleColor} />
                </div>
            </Card>
            {associatedCharacters.length > 0 && (
                 <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
                    <h3 className="text-xl font-bold mb-4" style={{ color: effectiveTitleColor }}>Personajes en {world.name} ({associatedCharacters.length})</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-80 overflow-y-auto custom-scrollbar-thin pr-2">
                        {associatedCharacters.map(char => <MiniCharacterLinkCard key={char.id} character={char} worldProfileTitleColor={effectiveTitleColor} />)}
                    </div>
                 </Card>
            )}
          </div>

          <aside className="lg:col-span-1 space-y-6">
            <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
                <h3 className="text-xl font-bold mb-4" style={{ color: effectiveTitleColor }}>Datos Planetarios</h3>
                <DetailItem label="Gravedad" value={world.gravity} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
                <DetailItem label="Composición Atmosférica" value={world.atmosphericComposition} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
                <DetailItem label="Climas Predominantes" value={world.predominantClimates} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
                <DetailItem label="Número de Lunas" value={world.numberOfMoons} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
            </Card>
            <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
              <h3 className="text-xl font-bold mb-4" style={{ color: effectiveTitleColor }}>Información Clave</h3>
              <DetailItem label="Nivel Tecnológico" value={world.technologyLevel} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
              <DetailItem label="Nivel de Magia/Poderes" value={world.magicLevel} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
              <DetailItem label="Sistema de Gobierno" value={world.governmentSystem} isCardDark={isPageDark} titleColor={effectiveTitleColor} />
              <DetailItem label="Continentes/Regiones" value={world.continentsRegions} isList isCardDark={isPageDark} titleColor={effectiveTitleColor} />
              <DetailItem label="Razas Dominantes" value={world.dominantRaces} isList isCardDark={isPageDark} titleColor={effectiveTitleColor} />
              <DetailItem label="Idiomas Comunes" value={world.languagesSpoken} isList isCardDark={isPageDark} titleColor={effectiveTitleColor} />
            </Card>
             <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
                <h3 className="text-xl font-bold mb-4" style={{ color: effectiveTitleColor }}>Naciones y Facciones</h3>
                <DetailItem label="Naciones/Potencias Principales" value={world.keyNationsOrPowers} isList isCardDark={isPageDark} titleColor={effectiveTitleColor} />
                <DetailItem label="Otras Facciones Relevantes" value={world.activeFactions} isList isCardDark={isPageDark} titleColor={effectiveTitleColor} />
            </Card>
            {!world.isPredefined && (
                <Card darkMode={isPageDark} className={`p-6 shadow-lg ${cardBgClass}`}>
                    <h3 className="text-xl font-bold mb-4" style={{ color: effectiveTitleColor }}>Acciones</h3>
                    <Button onClick={handleDeleteWorld} variant="danger" size="md" className="w-full">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        Eliminar este Mundo
                    </Button>
                     <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 text-center">Esta acción es permanente.</p>
                </Card>
            )}
          </aside>
        </div>
         <div className="mt-24 text-center">
            <Button onClick={() => navigate(PATHS.WORLD_SELECTION)} variant="secondary" size="lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                Volver a Selección de Mundos
            </Button>
        </div>
      </div>
    </div>
  );
};
