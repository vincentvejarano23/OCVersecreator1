
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate, NavigateFunction, useLocation } from 'react-router-dom';
import { Character, Comic, ArtPiece, SheetTheme, DEFAULT_CHARACTER, NarrativeData, SkillsData, ProfileLayoutRow, ProfileSectionLayout, CharacterOptionalFeatures, DEFAULT_CHARACTER_OPTIONAL_FEATURES, SpecialAbility, World, ProfileSectionKey, DEFAULT_PROFILE_SECTION_ORDER, DEFAULT_PROFILE_LAYOUT } from '../types';
import { ComicCard } from '../components/ComicCard';
import { AddComicModal } from '../components/AddComicModal';
import { ArtPieceCard } from '../components/ui/ArtPieceCard';
import { AddArtPieceModal } from '../components/AddArtPieceModal';
import { Button } from '../components/ui/Button';
import { Toast } from '../components/ui/Toast';
import { RadarChart } from '../components/ui/RadarChart';
import { Accordion } from '../components/ui/Accordion';
import {
    PATHS, LOCAL_STORAGE_SAVED_CHARACTERS_KEY, CLASS_THEME_COLORS, DEFAULT_THEME_COLOR, FALLBACK_THEME_COLOR,
    SKILL_NAMES, NARRATIVE_SECTION_TITLES_ES, BASE_ATTRIBUTE_NAMES_ES, PSYCHOLOGICAL_TRAIT_CHECKBOXES,
    SOCIAL_TRAIT_CHECKBOXES, BELIEF_NAMES, PRIORITY_NAMES, BIPOLAR_SLIDER_LABELS, POWER_CATEGORIES,
    PREDEFINED_WORLDS, LOCAL_STORAGE_USER_WORLDS_KEY
} from '../constants';
import { MOCK_CHARACTERS_ES } from './GalleryPage'; 

declare var html2canvas: any;

type ActiveTab = 'profile' | 'comics' | 'artGallery';

const OPTIONAL_FEATURES_QUESTIONNAIRE_LABELS_PROFILE: Record<keyof Omit<Character['optionalFeatures'], 'specialAbilities'>, string> = {
    hasPartner: "Tiene pareja",
    hasChildren: "Tiene hijos/as",
    hasSiblings: "Tiene hermanos/as",
    hasPets: "Tiene mascotas",
    smokes: "Fuma",
    drinksAlcohol: "Bebe alcohol",
    hasCommittedCrimes: "Ha cometido crímenes",
};

const getDisplayThemeColor = (character: Character | null): string => {
  if (!character) return FALLBACK_THEME_COLOR;
  const userColor = character.aesthetics.themeColor;
  if (userColor && userColor.toLowerCase() !== DEFAULT_THEME_COLOR.toLowerCase()) {
    return userColor;
  }
  const classColor = CLASS_THEME_COLORS[character.identity.characterClass];
  return classColor || FALLBACK_THEME_COLOR;
};

const ProfileSectionDisplay: React.FC<{ title: string; children: React.ReactNode; themeColor: string; className?: string, titleIcon?: React.ReactNode }> = ({ title, children, themeColor, className = '', titleIcon }) => (
  <div className={`mb-0 p-5 rounded-lg shadow-lg bg-white dark:bg-neutral-800 h-full flex flex-col ${className}`}>
    <h2 className="text-xl font-bold mb-4 pb-2 flex items-center" style={{ borderBottom: `2px solid ${themeColor}`}}>
      {titleIcon && <span className="mr-2.5 opacity-90" style={{color: themeColor}}>{titleIcon}</span>}
      <span style={{color: themeColor}}>{title}</span>
    </h2>
    <div className="flex-grow">
      {children}
    </div>
  </div>
);


const AttributeItem: React.FC<{ label: string; value: string | number | undefined | boolean; themeColor: string; small?: boolean; isBoolean?: boolean }> = ({ label, value, themeColor, small, isBoolean }) => {
  let displayValue: string | number | undefined | boolean = value;
  if (isBoolean) {
    displayValue = value ? 'Sí' : 'No';
  }
  return (
    <div className={`flex justify-between items-center py-1.5 px-2.5 rounded-md bg-neutral-100 dark:bg-neutral-700/60 mb-1.5 ${small ? 'text-xs' : 'text-sm'}`}>
      <span className="font-medium text-neutral-600 dark:text-neutral-300">{label}:</span>
      <span className="font-semibold" style={{ color: themeColor }}>{(displayValue === undefined || displayValue === null) ? (isBoolean ? 'No' : 'N/A') : (typeof displayValue === 'boolean' ? (displayValue ? 'Sí' : 'No') : String(displayValue))}</span>
    </div>
  );
};

const TraitListItem: React.FC<{ text: string; themeColor: string; iconType?: 'check' | 'power' }> = ({ text, themeColor, iconType = 'check' }) => (
  <li className="flex items-center text-sm text-neutral-700 dark:text-neutral-200 mb-1">
    {iconType === 'check' && (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-2 flex-shrink-0" style={{color: themeColor}} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    )}
    {iconType === 'power' && (
       <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-2 flex-shrink-0" style={{color: themeColor}} viewBox="0 0 20 20" fill="currentColor">
          <path d="M11.05 3.342c.468-1.173 2.196-1.173 2.664 0l1.474 3.686a1 1 0 00.948.69h3.868c1.234 0 1.745 1.522.802 2.345l-3.13 2.276a1 1 0 00-.363 1.118l1.474 3.686c.468 1.173-1.007 2.21-1.949 1.522L12.5 16.39a1 1 0 00-1.175 0l-3.13 2.276c-.942.688-2.417-.35-1.95-1.522l1.474-3.686a1 1 0 00-.363-1.118L3.92 10.063c-.943-.823-.432-2.345.802-2.345h3.868a1 1 0 00.948-.69l1.474-3.686z" />
        </svg>
    )}
    {text}
  </li>
);

const SpecialAbilityItem: React.FC<{ ability: SpecialAbility; themeColor: string; }> = ({ ability, themeColor }) => (
  <div className="py-2 px-3 rounded-md bg-neutral-100 dark:bg-neutral-700/60 mb-2 shadow-sm">
    <div className="flex justify-between items-center mb-1">
      <h4 className="text-base font-semibold" style={{ color: themeColor }}>{ability.name}</h4>
      <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: `${themeColor}20`, color: themeColor }}>
        Nivel: {ability.level}
      </span>
    </div>
    <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-1">Categoría: {ability.category}</p>
    {ability.description && (
      <p className="text-xs text-neutral-600 dark:text-neutral-300 whitespace-pre-wrap leading-snug border-t border-neutral-200 dark:border-neutral-600 pt-1 mt-1">
        {ability.description}
      </p>
    )}
  </div>
);

const TagDisplay: React.FC<{ tags: string[] | undefined; themeColor: string }> = ({ tags, themeColor }) => {
  if (!tags || tags.length === 0) {
    return <p className="text-xs italic text-neutral-500 dark:text-neutral-400">Sin etiquetas asignadas.</p>;
  }
  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {tags.map(tag => (
        <span
          key={tag}
          className="text-xs font-medium px-2.5 py-1 rounded-full"
          style={{ backgroundColor: `${themeColor}20`, color: themeColor, border: `1px solid ${themeColor}80` }}
        >
          #{tag}
        </span>
      ))}
    </div>
  );
};

const getFractionValue = (fraction: ProfileSectionLayout['widthFraction']): number => {
  if (fraction === '1/1') return 1;
  if (fraction === '1/2') return 0.5;
  if (fraction === '1/3') return 1/3;
  if (fraction === '2/3') return 2/3;
  return 1; // Fallback, should not happen with typed values
};

const sumWidthFractions = (sections: ProfileSectionLayout[]): number => {
  return sections.reduce((sum, sec) => sum + getFractionValue(sec.widthFraction), 0);
};


export const CharacterProfilePage: React.FC = () => {
  const { characterId } = useParams<{ characterId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [character, setCharacter] = useState<Character | null>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('profile');
  const [isAddComicModalOpen, setIsAddComicModalOpen] = useState(false);
  const [isAddArtPieceModalOpen, setIsAddArtPieceModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('info');
  const [isEditableCharacter, setIsEditableCharacter] = useState(false);
  const profileContentRef = useRef<HTMLDivElement>(null);
  const [isTakingScreenshot, setIsTakingScreenshot] = useState(false);
  
  const [profileLayout, setProfileLayout] = useState<ProfileLayoutRow[]>([]);
  const [draggedItem, setDraggedItem] = useState<{sectionLayout: ProfileSectionLayout, sourceRowId: string, sourceSectionIndex: number} | null>(null);
  const [dropTargetInfo, setDropTargetInfo] = useState<{ type: 'beforeRow' | 'afterRow' | 'inRowLeft' | 'inRowRight', rowId?: string, sectionId?: string } | null>(null);
  
  const displayThemeColor = getDisplayThemeColor(character);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage(message);
    setToastType(type);
  };

  const updateCharacterInStorage = useCallback((updatedChar: Character): boolean => {
    if (isEditableCharacter) {
      try {
        const savedCharactersRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
        let savedCharacters: Character[] = savedCharactersRaw ? JSON.parse(savedCharactersRaw) : [];
        const charIndex = savedCharacters.findIndex(c => c.id === updatedChar.id);
        if (charIndex > -1) savedCharacters[charIndex] = updatedChar;
        else savedCharacters.push(updatedChar);
        localStorage.setItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY, JSON.stringify(savedCharacters));
        return true;
      } catch (e) {
        console.error("Error updating character in localStorage:", e);
        showToast("Error al guardar cambios del personaje.", "error");
        return false;
      }
    }
    return false;
  }, [isEditableCharacter]);


  useEffect(() => {
    setIsLoading(true);
    setError(null);
    let foundCharacter: Character | undefined | null = null;
    let fromLocalStorage = false;

    if (location.state && (location.state as any).character) {
      foundCharacter = (location.state as any).character as Character;
      const savedCharsRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
      if (savedCharsRaw) {
          const savedChars: Character[] = JSON.parse(savedCharsRaw);
          if (savedChars.some(c => c.id === foundCharacter?.id)) {
              fromLocalStorage = true;
          }
      }
    } else if (characterId) { 
      try {
        const savedCharactersRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
        if (savedCharactersRaw) {
          const savedCharacters: Character[] = JSON.parse(savedCharactersRaw);
          foundCharacter = savedCharacters.find(c => c.id === characterId);
          if (foundCharacter) fromLocalStorage = true;
        }
      } catch (e) { console.error("Error reading from localStorage:", e); }
      
      if (!foundCharacter && MOCK_CHARACTERS_ES) {
        foundCharacter = MOCK_CHARACTERS_ES.find(c => c.id === characterId);
      }
    }

    if (foundCharacter) {
      const charWithDefaults: Character = {
        ...DEFAULT_CHARACTER,
        ...foundCharacter,
        identity: { ...DEFAULT_CHARACTER.identity, ...foundCharacter.identity },
        baseAttributes: { ...DEFAULT_CHARACTER.baseAttributes, ...foundCharacter.baseAttributes },
        skills: { ...DEFAULT_CHARACTER.skills, ...foundCharacter.skills },
        psychologicalTraits: { ...DEFAULT_CHARACTER.psychologicalTraits, ...foundCharacter.psychologicalTraits },
        socialTraits: { ...DEFAULT_CHARACTER.socialTraits, ...foundCharacter.socialTraits },
        beliefs: { ...DEFAULT_CHARACTER.beliefs, ...foundCharacter.beliefs },
        priorities: { ...DEFAULT_CHARACTER.priorities, ...foundCharacter.priorities },
        narrative: { ...DEFAULT_CHARACTER.narrative, ...foundCharacter.narrative },
        aesthetics: { ...DEFAULT_CHARACTER.aesthetics, ...foundCharacter.aesthetics },
        optionalFeatures: {
          ...DEFAULT_CHARACTER_OPTIONAL_FEATURES,
          ...(foundCharacter.optionalFeatures || {}), 
          specialAbilities: (foundCharacter.optionalFeatures?.specialAbilities || []).map((ab, idx) => ({
            id: (ab as SpecialAbility).id || `${Date.now()}-loaded-${idx}`, 
            name: (ab as SpecialAbility).name || 'Habilidad Desconocida',
            description: (ab as SpecialAbility).description || '',
            category: (ab as SpecialAbility).category || POWER_CATEGORIES[0],
            level: Number.isFinite(Number((ab as SpecialAbility).level)) ? Number((ab as SpecialAbility).level) : 0,
          }))
        },
        comics: foundCharacter.comics || [],
        artGallery: foundCharacter.artGallery || [],
        isPublic: typeof foundCharacter.isPublic === 'boolean' ? foundCharacter.isPublic : true,
      };
      
      let initialLayout = charWithDefaults.profileLayout;
      if (!initialLayout || initialLayout.length === 0 || initialLayout.some(row => !row.sections || row.sections.length === 0)) {
          initialLayout = (charWithDefaults.profileSectionOrder && charWithDefaults.profileSectionOrder.length > 0)
            ? charWithDefaults.profileSectionOrder.map((key, index) => ({
                id: `migrated-row-${key}-${index}-${Date.now()}`,
                sections: [{ id: `mig-section-${key}-${index}-${Date.now()}`, key, widthFraction: '1/1' as ProfileSectionLayout['widthFraction'] }]
              }))
            : JSON.parse(JSON.stringify(DEFAULT_PROFILE_LAYOUT));
      } else {
        initialLayout = initialLayout.map(row => ({
            ...row,
            id: row.id || `row-autoid-${Date.now()}-${Math.random().toString(16).slice(2)}`,
            sections: row.sections.map(section => ({
                ...section,
                id: section.id || `section-autoid-${section.key}-${Date.now()}-${Math.random().toString(16).slice(2)}`
            })).filter(section => Object.values(ProfileSectionKey).includes(section.key))
        })).filter(row => row.sections.length > 0);
      }

      const allPresentKeys = new Set(initialLayout.flatMap(row => row.sections.map(s => s.key)));
      const missingSections = DEFAULT_PROFILE_SECTION_ORDER.filter(key => !allPresentKeys.has(key));
      if (missingSections.length > 0) {
         missingSections.forEach(key => {
           initialLayout!.push({ 
             id: `row-missing-${key}-${Date.now()}`, 
             sections: [{id: `section-missing-${key}-${Date.now()}`, key, widthFraction: '1/1'}]
           });
         });
      }
      
      charWithDefaults.profileLayout = initialLayout;
      charWithDefaults.profileSectionOrder = undefined;

      setCharacter(charWithDefaults);
      setProfileLayout(JSON.parse(JSON.stringify(initialLayout)));
      setIsEditableCharacter(fromLocalStorage); 
      
      if (fromLocalStorage && (!foundCharacter.profileLayout || foundCharacter.profileLayout.length === 0 || missingSections.length > 0)) {
          updateCharacterInStorage(charWithDefaults);
      }

      if (charWithDefaults.worldId) {
        let charWorld = PREDEFINED_WORLDS.find(w => w.id === charWithDefaults.worldId);
        if (!charWorld) {
          const userWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
          if (userWorldsRaw) {
            charWorld = (JSON.parse(userWorldsRaw) as World[]).find(w => w.id === charWithDefaults.worldId);
          }
        }
        setWorld(charWorld || null);
      } else {
        setWorld(null);
      }

    } else {
      setError(`Personaje con ID "${characterId}" no encontrado.`);
    }
    setIsLoading(false);
  }, [characterId, location.state, updateCharacterInStorage]);

  const handleAddComic = (newComicData: Omit<Comic, 'id'>) => {
    if (!character) return;
    const newComic: Comic = { ...newComicData, id: `comic-${Date.now().toString()}` };
    const updatedCharacter: Character = { ...character, comics: [...(character.comics || []), newComic] };
    setCharacter(updatedCharacter);

    if (updateCharacterInStorage(updatedCharacter)) {
      showToast(`Cómic "${newComic.title}" añadido y personaje guardado.`, "success");
    } else {
      showToast(`Cómic "${newComic.title}" añadido (no persistirá para personajes de galería).`, "info");
    }
  };

  const handleAddArtPiece = (newArtPieceData: Omit<ArtPiece, 'id'>) => {
    if (!character) return;
    const newArtPiece: ArtPiece = { ...newArtPieceData, id: `art-${Date.now().toString()}` };
    const updatedCharacter: Character = { ...character, artGallery: [...(character.artGallery || []), newArtPiece] };
    setCharacter(updatedCharacter);

    if (updateCharacterInStorage(updatedCharacter)) {
      showToast(`Obra de arte "${newArtPiece.title || 'Sin Título'}" añadida y personaje guardado.`, "success");
    } else {
      showToast(`Obra de arte "${newArtPiece.title || 'Sin Título'}" añadida (no persistirá para personajes de galería).`, "info");
    }
  };

  const handleDeleteArtPiece = (artPieceId: string) => {
     if (!character) return;
    const updatedArtGallery = character.artGallery.filter(art => art.id !== artPieceId);
    const updatedCharacter: Character = { ...character, artGallery: updatedArtGallery };
    setCharacter(updatedCharacter);

    const artPieceToDelete = character.artGallery.find(art => art.id === artPieceId);
    if (updateCharacterInStorage(updatedCharacter)) {
      showToast(`Obra de arte "${artPieceToDelete?.title || 'Sin Título'}" eliminada y personaje guardado.`, "success");
    } else {
       showToast(`Obra de arte "${artPieceToDelete?.title || 'Sin Título'}" eliminada (no persistirá para personajes de galería).`, "info");
    }
  };

  const handleTakeProfileScreenshot = async () => {
    if (typeof html2canvas === 'undefined') {
      showToast("Error: html2canvas no está cargada.", "error");
      return;
    }
    if (!profileContentRef.current || !character) {
      showToast("Error: No se encontró el contenido del perfil para la captura.", "error");
      return;
    }
    setIsTakingScreenshot(true);
    const targetElement = profileContentRef.current;
    const pageIsDark = effectiveProfileTheme === 'dark';

    try {
      const canvas = await html2canvas(targetElement, {
        scale: window.devicePixelRatio * 1.5,
        useCORS: true,
        backgroundColor: pageIsDark ? '#18181b' : '#f9fafb', 
        logging: false,
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.offsetWidth,
        windowHeight: document.documentElement.offsetHeight,
      });
      const imageDataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imageDataUrl;
      link.download = `${character.identity.name?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'personaje'}_perfil_ocverse.png`;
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

  const getTopSkillsForRadar = (skillsData: SkillsData = {}, count: number = 6): { label: string; value: number }[] => {
    return Object.entries(skillsData)
      .map(([key, value]) => ({ label: SKILL_NAMES[key] || key, value }))
      .filter(skill => skill.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, count);
  };

  const rebalanceRowWidths = (sections: ProfileSectionLayout[]): ProfileSectionLayout[] => {
    const count = sections.length;
    if (count === 0) return [];
    if (count === 1) return [{ ...sections[0], widthFraction: '1/1' }];
    if (count === 2) return sections.map(s => ({ ...s, widthFraction: '1/2' }));
    if (count >= 3) return sections.map(s => ({ ...s, widthFraction: '1/3' })); // Max 3 columns for simplicity
    return sections; // Should not reach here
  };

  const cleanupLayout = (layout: ProfileLayoutRow[]): ProfileLayoutRow[] => {
    return layout.map(row => ({
      ...row,
      sections: rebalanceRowWidths(row.sections)
    })).filter(row => row.sections.length > 0);
  };


  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, sectionLayout: ProfileSectionLayout, sourceRowId: string, sourceSectionIndex: number) => {
    if (!isEditableCharacter) return;
    setDraggedItem({ sectionLayout, sourceRowId, sourceSectionIndex });
    e.dataTransfer.setData('text/plain', sectionLayout.id);
    e.dataTransfer.effectAllowed = "move";
    e.currentTarget.classList.add('opacity-40', 'scale-95');
    document.body.classList.add('grabbing-cursor');
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, targetRowId?: string, targetSectionId?: string, position?: 'beforeRow' | 'afterRow' | 'inRowLeft' | 'inRowRight') => {
    e.preventDefault();
    if (!draggedItem || !isEditableCharacter) return;
    e.dataTransfer.dropEffect = "move";
  
    let newDropTargetInfo: typeof dropTargetInfo = null;
  
    if (targetRowId && targetSectionId && position === 'inRowLeft') {
        newDropTargetInfo = { type: 'inRowLeft', rowId: targetRowId, sectionId: targetSectionId };
    } else if (targetRowId && targetSectionId && position === 'inRowRight') {
        newDropTargetInfo = { type: 'inRowRight', rowId: targetRowId, sectionId: targetSectionId };
    } else if (targetRowId && position === 'beforeRow') {
        newDropTargetInfo = { type: 'beforeRow', rowId: targetRowId };
    } else if (targetRowId && position === 'afterRow') {
        newDropTargetInfo = { type: 'afterRow', rowId: targetRowId };
    } else if (!targetRowId && position === 'afterRow') { // Dropping at the very end
        newDropTargetInfo = { type: 'afterRow' };
    }
    
    if (JSON.stringify(newDropTargetInfo) !== JSON.stringify(dropTargetInfo)) {
        setDropTargetInfo(newDropTargetInfo);
    }
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!draggedItem || !dropTargetInfo || !isEditableCharacter) return;
  
    let newLayout = JSON.parse(JSON.stringify(profileLayout)) as ProfileLayoutRow[];
    const { sectionLayout: draggedSectionLayout, sourceRowId, sourceSectionIndex } = draggedItem;
  
    // 1. Remove dragged section from original position & rebalance source row
    const sourceRowGlobalIndex = newLayout.findIndex(r => r.id === sourceRowId);
    if (sourceRowGlobalIndex !== -1) {
      newLayout[sourceRowGlobalIndex].sections.splice(sourceSectionIndex, 1);
      if (newLayout[sourceRowGlobalIndex].sections.length > 0) {
        newLayout[sourceRowGlobalIndex].sections = rebalanceRowWidths(newLayout[sourceRowGlobalIndex].sections);
      } else {
        // If source row becomes empty, remove it
        newLayout.splice(sourceRowGlobalIndex, 1);
      }
    }
  
    // 2. Add to new position
    if (dropTargetInfo.type === 'beforeRow' || dropTargetInfo.type === 'afterRow') {
      const newRow: ProfileLayoutRow = { 
        id: `row-${Date.now()}-${Math.random().toString(16).slice(2)}`, 
        sections: [{ ...draggedSectionLayout, widthFraction: '1/1' }] 
      };
      const targetRowGlobalIndex = dropTargetInfo.rowId ? newLayout.findIndex(r => r.id === dropTargetInfo.rowId) : -1;
      
      if (targetRowGlobalIndex !== -1) {
        newLayout.splice(dropTargetInfo.type === 'beforeRow' ? targetRowGlobalIndex : targetRowGlobalIndex + 1, 0, newRow);
      } else if (dropTargetInfo.type === 'afterRow') { // Add to end if no specific rowId
        newLayout.push(newRow);
      } else { // Fallback: if beforeRow but no rowId (e.g. dropping at very top)
        newLayout.unshift(newRow);
      }
    } else if ((dropTargetInfo.type === 'inRowLeft' || dropTargetInfo.type === 'inRowRight') && dropTargetInfo.rowId && dropTargetInfo.sectionId) {
      const targetRowGlobalIndex = newLayout.findIndex(r => r.id === dropTargetInfo.rowId);
      if (targetRowGlobalIndex !== -1) {
        const targetRow = newLayout[targetRowGlobalIndex];
        const targetSectionLocalIndex = targetRow.sections.findIndex(s => s.id === dropTargetInfo.sectionId);
        
        if (targetSectionLocalIndex !== -1) {
          const currentSectionsInRow = targetRow.sections.length;
          let canInsertHorizontally = false;
  
          if (currentSectionsInRow < 3) { // Max 3 columns logic
            if (currentSectionsInRow === 1 && targetRow.sections[0].widthFraction === '1/1') {
              targetRow.sections[0].widthFraction = '1/2';
              const newSection = { ...draggedSectionLayout, widthFraction: '1/2' as ProfileSectionLayout['widthFraction'] };
              if (dropTargetInfo.type === 'inRowLeft') targetRow.sections.splice(targetSectionLocalIndex, 0, newSection);
              else targetRow.sections.splice(targetSectionLocalIndex + 1, 0, newSection);
              canInsertHorizontally = true;
            } else if (currentSectionsInRow === 2 && sumWidthFractions(targetRow.sections) <= 1) { // e.g., two 1/2s
              targetRow.sections.forEach(s => s.widthFraction = '1/3');
              const newSection = { ...draggedSectionLayout, widthFraction: '1/3' as ProfileSectionLayout['widthFraction'] };
              if (dropTargetInfo.type === 'inRowLeft') targetRow.sections.splice(targetSectionLocalIndex, 0, newSection);
              else targetRow.sections.splice(targetSectionLocalIndex + 1, 0, newSection);
              canInsertHorizontally = true;
            }
          }
  
          if (!canInsertHorizontally) { // Fallback: Insert as new row below target row
            const newRow: ProfileLayoutRow = { 
              id: `row-${Date.now()}-${Math.random().toString(16).slice(2)}`, 
              sections: [{ ...draggedSectionLayout, widthFraction: '1/1' }] 
            };
            newLayout.splice(targetRowGlobalIndex + 1, 0, newRow);
          }
        } else { // Section within row not found, fallback to new row
            const newRow: ProfileLayoutRow = { id: `row-${Date.now()}`, sections: [{ ...draggedSectionLayout, widthFraction: '1/1' }] };
            newLayout.splice(targetRowGlobalIndex + 1, 0, newRow);
        }
      } else { // Target row not found, fallback (should not happen if IDs are correct)
         const newRow: ProfileLayoutRow = { id: `row-${Date.now()}`, sections: [{ ...draggedSectionLayout, widthFraction: '1/1' }] };
         newLayout.push(newRow);
      }
    }
  
    const finalCleanedLayout = cleanupLayout(newLayout);
    setProfileLayout(finalCleanedLayout);
  
    if (character) {
      const updatedCharacter = { ...character, profileLayout: finalCleanedLayout, profileSectionOrder: undefined };
      setCharacter(updatedCharacter);
      if (isEditableCharacter) {
        updateCharacterInStorage(updatedCharacter);
        showToast("Diseño del perfil actualizado.", "success");
      }
    }
  
    setDraggedItem(null);
    setDropTargetInfo(null);
  };
  
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    if (!isEditableCharacter) return;
    e.currentTarget.classList.remove('opacity-40', 'scale-95');
    setDraggedItem(null);
    setDropTargetInfo(null);
    document.body.classList.remove('grabbing-cursor');
  };

  const handleRestoreDefaultLayout = () => {
      const defaultLayoutCopy = JSON.parse(JSON.stringify(DEFAULT_PROFILE_LAYOUT)); 
      
      // Ensure all sections in default layout have unique IDs if they don't already
      const layoutWithUniqueIds = defaultLayoutCopy.map((row: ProfileLayoutRow) => ({
        ...row,
        id: row.id || `row-default-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        sections: row.sections.map((section: ProfileSectionLayout) => ({
          ...section,
          id: section.id || `section-default-${section.key}-${Date.now()}-${Math.random().toString(16).slice(2)}`
        }))
      }));

      setProfileLayout(layoutWithUniqueIds);
      if (character && isEditableCharacter) {
        const updatedCharacter = { ...character, profileLayout: layoutWithUniqueIds, profileSectionOrder: undefined };
        setCharacter(updatedCharacter); 
        updateCharacterInStorage(updatedCharacter);
        showToast("Diseño del perfil restaurado al predeterminado.", "success");
      } else if (character) { 
        const updatedCharacter = { ...character, profileLayout: layoutWithUniqueIds, profileSectionOrder: undefined };
        setCharacter(updatedCharacter);
        showToast("Vista del perfil restaurada al predeterminado (cambios no guardados).", "info");
      }
    };


  if (isLoading) { return <div className="flex items-center justify-center min-h-screen"><p className="text-xl text-neutral-600 dark:text-neutral-300">Cargando perfil del personaje...</p></div> }
  if (error) {  return <div className="flex items-center justify-center min-h-screen"><p className="text-xl text-red-500 dark:text-red-400">{error}</p></div> }
  if (!character) return <div className="flex items-center justify-center min-h-screen"><p className="text-xl text-neutral-600 dark:text-neutral-300">Personaje no encontrado.</p></div>;

  const { identity, baseAttributes, skills, psychologicalTraits, socialTraits, beliefs, priorities, narrative, aesthetics, artGallery, comics, optionalFeatures } = character;
  const topSkills = getTopSkillsForRadar(skills);
  const effectiveProfileTheme = aesthetics.sheetStyle === SheetTheme.Game ? SheetTheme.Dark : aesthetics.sheetStyle; 
  const isSheetDark = effectiveProfileTheme === 'dark';
  const pageBgClass = isSheetDark ? 'dark:bg-neutral-900' : 'bg-gray-100 dark:bg-neutral-950';

  const sectionRenderMap: Record<ProfileSectionKey, () => JSX.Element | JSX.Element[] | null | undefined> = {
    [ProfileSectionKey.FULL_BODY_IMAGE]: () => (
      aesthetics.fullBodyImageUrl && (
        <ProfileSectionDisplay title="Ilustración de Cuerpo Completo" themeColor={displayThemeColor}>
            <div className="flex justify-center items-center p-4 bg-neutral-100 dark:bg-neutral-700/30 rounded-lg">
                <img 
                    src={aesthetics.fullBodyImageUrl} 
                    alt={`Ilustración de cuerpo completo de ${identity.name}`}
                    className="max-w-full max-h-[60vh] object-contain rounded-md shadow-lg"
                />
            </div>
            {isEditableCharacter && (
                 <div className="text-center mt-3">
                     <label htmlFor="fullBodyImageUpload" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                         Cambiar ilustración de cuerpo completo
                         <input
                            type="file" id="fullBodyImageUpload" className="sr-only" accept="image/*"
                            onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                    const file = e.target.files[0];
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                        const updatedAesthetics = { ...character.aesthetics, fullBodyImageUrl: reader.result as string };
                                        const updatedChar = {...character, aesthetics: updatedAesthetics};
                                        setCharacter(updatedChar);
                                        if(updateCharacterInStorage(updatedChar)){
                                          showToast("Ilustración de cuerpo completo actualizada y guardada.", "success");
                                        } else {
                                           showToast("Ilustración de cuerpo completo actualizada (no persistirá).", "info");
                                        }
                                    };
                                    reader.readAsDataURL(file);
                                }
                            }}
                        />
                     </label>
                 </div>
             )}
        </ProfileSectionDisplay>
      )
    ),
    [ProfileSectionKey.IDENTITY_SUMMARY_ATTRIBUTES]: () => (
      <>
      <ProfileSectionDisplay title="Identidad y Resumen" themeColor={displayThemeColor}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <AttributeItem label="Edad" value={identity.age} themeColor={displayThemeColor} />
          <AttributeItem label="Género" value={identity.gender} themeColor={displayThemeColor} />
          <AttributeItem label="Alineación" value={identity.alignment} themeColor={displayThemeColor} />
          <AttributeItem label="Origen" value={identity.originLocation} themeColor={displayThemeColor} />
          <AttributeItem label="Rol Principal" value={identity.rolePlayType} themeColor={displayThemeColor} />
          <AttributeItem label="Altura" value={baseAttributes.height} themeColor={displayThemeColor} />
          <AttributeItem label="Peso" value={baseAttributes.weight} themeColor={displayThemeColor} />
        </div>
        {identity.languagesSpoken && identity.languagesSpoken.length > 0 && (
           <div className="mt-4">
              <h4 className="text-xs font-semibold uppercase text-neutral-500 dark:text-neutral-400 mb-1">Idiomas</h4>
              <TagDisplay tags={identity.languagesSpoken} themeColor={displayThemeColor} />
           </div>
        )}
        {identity.affiliations && identity.affiliations.length > 0 && (
           <div className="mt-4">
              <h4 className="text-xs font-semibold uppercase text-neutral-500 dark:text-neutral-400 mb-1">Afiliaciones</h4>
              <TagDisplay tags={identity.affiliations} themeColor={displayThemeColor} />
           </div>
        )}
      </ProfileSectionDisplay>
       <ProfileSectionDisplay title="Atributos Principales RPG" themeColor={displayThemeColor} className="mt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1">
           {(Object.keys(BASE_ATTRIBUTE_NAMES_ES) as Array<keyof typeof BASE_ATTRIBUTE_NAMES_ES>).map(key => (
             <AttributeItem key={key} label={BASE_ATTRIBUTE_NAMES_ES[key]} value={baseAttributes[key]} themeColor={displayThemeColor} small/>
           ))}
        </div>
      </ProfileSectionDisplay>
      <ProfileSectionDisplay title="Rasgos Físicos Generales" themeColor={displayThemeColor} className="mt-4">
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
            <AttributeItem label="Energía/Vitalidad" value={`${baseAttributes.energy}%`} themeColor={displayThemeColor} small/>
            <AttributeItem label="Belleza/Atractivo" value={`${baseAttributes.beauty}%`} themeColor={displayThemeColor} small/>
            <AttributeItem label="Estilo/Presencia" value={`${baseAttributes.style}%`} themeColor={displayThemeColor} small/>
            <AttributeItem label="Higiene/Cuidado" value={`${baseAttributes.hygiene}%`} themeColor={displayThemeColor} small/>
         </div>
      </ProfileSectionDisplay>
      </>
    ),
    [ProfileSectionKey.SKILLS_OVERVIEW]: () => (
      <>
      {topSkills.length > 0 && (
          <ProfileSectionDisplay title="Habilidades Destacadas" themeColor={displayThemeColor}>
              <div className="flex justify-center items-center min-h-[280px] md:min-h-[320px]">
                 <RadarChart data={topSkills} themeColor={displayThemeColor} size={300} isDarkMode={isSheetDark} />
              </div>
          </ProfileSectionDisplay>
      )}
      {Object.values(skills).some(val => val > 0) && (
        <ProfileSectionDisplay title="Listado Completo de Habilidades" themeColor={displayThemeColor} className={topSkills.length > 0 ? "mt-4" : ""}>
          <div className="space-y-1 max-h-80 overflow-y-auto custom-scrollbar-thin pr-1">
            {Object.entries(SKILL_NAMES)
              .filter(([key]) => skills[key] > 0)
              .sort(([, aLabel], [, bLabel]) => aLabel.localeCompare(bLabel)) 
              .map(([key, label]) => (
                <AttributeItem key={key} label={label} value={`${skills[key]}%`} themeColor={displayThemeColor} small />
            ))}
          </div>
        </ProfileSectionDisplay>
      )}
      </>
    ),
    [ProfileSectionKey.MIND_PSYCHOLOGY]: () => (
      <ProfileSectionDisplay title="Mente y Psicología" themeColor={displayThemeColor}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
              <div>
                  <AttributeItem label="Felicidad" value={`${psychologicalTraits.happiness}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Ansiedad" value={`${psychologicalTraits.anxiety}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Paciencia" value={`${psychologicalTraits.patience}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Pasión" value={`${psychologicalTraits.passion}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Humor" value={`${psychologicalTraits.humor}%`} themeColor={displayThemeColor} small/>
              </div>
              <div>
                 {Object.entries(BIPOLAR_SLIDER_LABELS)
                  .filter(([key]) => key in psychologicalTraits)
                  .map(([key, labelsData]) => (
                      <AttributeItem key={key} label={`${labelsData.min}/${labelsData.max}`} value={`${psychologicalTraits[key as keyof typeof psychologicalTraits]}%`} themeColor={displayThemeColor} small/>
                  ))}
              </div>
          </div>
           <h4 className="text-xs font-semibold uppercase text-neutral-500 dark:text-neutral-400 mt-4 mb-1">Otros Rasgos Psicológicos:</h4>
           <ul className="list-none space-y-0.5">
              {Object.entries(PSYCHOLOGICAL_TRAIT_CHECKBOXES)
                  .filter(([key]) => psychologicalTraits[key as keyof typeof psychologicalTraits])
                  .map(([key, label]) => <TraitListItem key={key} text={label} themeColor={displayThemeColor}/> )
              }
              {Object.values(psychologicalTraits).filter(v => typeof v === 'boolean').every(v => !v) && <p className="text-xs italic text-neutral-500 dark:text-neutral-400">Ninguno destacado.</p>}
           </ul>
      </ProfileSectionDisplay>
    ),
    [ProfileSectionKey.SOCIAL_TRAITS]: () => (
       <ProfileSectionDisplay title="Rasgos Sociales" themeColor={displayThemeColor}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
              <div>
                  <AttributeItem label="Carisma Social" value={`${socialTraits.socialCharisma}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Empatía" value={`${socialTraits.empathy}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Generosidad" value={`${socialTraits.generosity}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Agresión" value={`${socialTraits.aggression}%`} themeColor={displayThemeColor} small/>
                  <AttributeItem label="Libido" value={`${socialTraits.libido}%`} themeColor={displayThemeColor} small/>
              </div>
              <div>
                 {Object.entries(BIPOLAR_SLIDER_LABELS)
                  .filter(([key]) => key in socialTraits)
                  .map(([key, labelsData]) => (
                    <AttributeItem key={key} label={`${labelsData.min}/${labelsData.max}`} value={`${socialTraits[key as keyof typeof socialTraits]}%`} themeColor={displayThemeColor} small/>
                  ))}
              </div>
          </div>
           <h4 className="text-xs font-semibold uppercase text-neutral-500 dark:text-neutral-400 mt-4 mb-1">Otros Rasgos Sociales:</h4>
           <ul className="list-none space-y-0.5">
              {Object.entries(SOCIAL_TRAIT_CHECKBOXES)
                  .filter(([key]) => socialTraits[key as keyof typeof socialTraits])
                  .map(([key, label]) => <TraitListItem key={key} text={label} themeColor={displayThemeColor}/> )
              }
               {Object.values(socialTraits).filter(v => typeof v === 'boolean').every(v => !v) && <p className="text-xs italic text-neutral-500 dark:text-neutral-400">Ninguno destacado.</p>}
           </ul>
      </ProfileSectionDisplay>
    ),
    [ProfileSectionKey.BELIEFS_VALUES]: () => (
      <ProfileSectionDisplay title="Creencias y Valores" themeColor={displayThemeColor}>
           <h4 className="text-xs font-semibold uppercase text-neutral-500 dark:text-neutral-400 mb-1">Creencias Clave:</h4>
           <ul className="list-none space-y-0.5 mb-3">
              {Object.entries(BELIEF_NAMES)
                  .filter(([key]) => beliefs[key])
                  .map(([key, label]) => <TraitListItem key={key} text={label} themeColor={displayThemeColor}/> )
              }
              {Object.values(beliefs).every(v => !v) && <p className="text-xs italic text-neutral-500 dark:text-neutral-400">Sin creencias destacadas.</p>}
           </ul>
            <h4 className="text-xs font-semibold uppercase text-neutral-500 dark:text-neutral-400 mb-1">Principales Prioridades:</h4>
            <div className="space-y-1">
              {Object.entries(PRIORITY_NAMES)
                 .filter(([key]) => (priorities[key] ?? 0) > 0) 
                 .sort(([keyA], [keyB]) => (priorities[keyB] ?? 0) - (priorities[keyA] ?? 0))
                 .slice(0, 5)
                 .map(([key, label]) => (
                  <AttributeItem key={key} label={label} value={`${priorities[key]}/5`} themeColor={displayThemeColor} small/>
                ))
              }
               {Object.values(priorities).every(v => v === 0) && <p className="text-xs italic text-neutral-500 dark:text-neutral-400">Sin prioridades destacadas.</p>}
            </div>
      </ProfileSectionDisplay>
    ),
    [ProfileSectionKey.NARRATIVE_BACKGROUND]: () => (
      <ProfileSectionDisplay title="Trasfondo Narrativo" themeColor={displayThemeColor}>
        <div className="space-y-4">
          {(Object.keys(narrative) as Array<keyof NarrativeData>)
            .filter(key => {
              const narrativeFieldsToDisplayInAccordion = ['personality', 'backstory', 'motivations', 'goalsShortTerm', 'goalsLongTerm', 'internalConflicts', 'externalConflicts', 'importantRelationships', 'equipmentSpecialArtifacts', 'healthStatus', 'phobiasFears', 'scarsDistinctiveMarks'];
              return narrativeFieldsToDisplayInAccordion.includes(key) && narrative[key] && narrative[key]!.trim() !== '';
            })
            .map((key) => (
              <Accordion key={key} title={NARRATIVE_SECTION_TITLES_ES[key]} themeColor={displayThemeColor} defaultOpen={['personality', 'backstory'].includes(key)}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-700 dark:text-neutral-200">
                  {narrative[key]}
                </p>
              </Accordion>
            ))
          }
          {Object.values(narrative).every(val => !val || val.trim() === '') && (
              <p className="text-sm italic text-neutral-500 dark:text-neutral-400">Sin detalles narrativos proporcionados.</p>
          )}
        </div>
      </ProfileSectionDisplay>
    ),
    [ProfileSectionKey.OPTIONAL_FEATURES]: () => (
      (character.optionalFeatures && (Object.values(character.optionalFeatures).some(val => Array.isArray(val) ? val.length > 0 : val === true) || character.optionalFeatures.specialAbilities.length > 0)) && (
        <ProfileSectionDisplay title="Habilidades Avanzadas y Detalles Personales" themeColor={displayThemeColor}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
            <div>
              <h3 className="text-md font-semibold mb-2 text-neutral-700 dark:text-neutral-200" style={{color: displayThemeColor}}>Cuestionario Personal</h3>
              {(Object.keys(OPTIONAL_FEATURES_QUESTIONNAIRE_LABELS_PROFILE) as Array<keyof Omit<CharacterOptionalFeatures, 'specialAbilities'>>).map(key => (
                character.optionalFeatures.hasOwnProperty(key) &&
                <AttributeItem
                  key={key}
                  label={OPTIONAL_FEATURES_QUESTIONNAIRE_LABELS_PROFILE[key]}
                  value={(character.optionalFeatures as any)[key]}
                  themeColor={displayThemeColor}
                  small
                  isBoolean
                />
              ))}
            </div>
            {character.optionalFeatures.specialAbilities && character.optionalFeatures.specialAbilities.length > 0 && (
              <div>
                <h3 className="text-md font-semibold mb-2 text-neutral-700 dark:text-neutral-200" style={{color: displayThemeColor}}>Poderes y Habilidades Especiales</h3>
                <div className="space-y-2">
                  {character.optionalFeatures.specialAbilities.map(ability => (
                    <SpecialAbilityItem key={ability.id} ability={ability} themeColor={displayThemeColor} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </ProfileSectionDisplay>
      )
    ),
  };

  const getSectionWidthClass = (fraction: ProfileSectionLayout['widthFraction']): string => {
    switch (fraction) {
      case '1/1': return 'md:w-full';
      case '1/2': return 'md:w-1/2';
      case '1/3': return 'md:w-1/3';
      case '2/3': return 'md:w-2/3';
      default: return 'md:w-full';
    }
  };

  const getDropIndicatorClass = (isActive: boolean) => 
    isActive 
      ? `border-2 border-dashed rounded-lg bg-opacity-10` 
      : 'border-2 border-transparent';

  return (
    <div className={`min-h-screen ${pageBgClass} text-neutral-800 dark:text-neutral-100`}>
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} type={toastType} />
      <style>{`.grabbing-cursor, .grabbing-cursor * { cursor: grabbing !important; }`}</style>

      <div ref={profileContentRef}>
        <header className="py-8 px-4 md:px-8 shadow-md" style={{ backgroundColor: isSheetDark ? '#1f2937' : '#f9fafb', borderBottom: `3px solid ${displayThemeColor}`}}>
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-6 md:gap-8">
            {aesthetics.imageUrl && (
              <div className="relative flex-shrink-0">
                  <img
                      src={aesthetics.imageUrl}
                      alt={`Retrato de ${identity.name}`}
                      className="w-40 h-52 md:w-48 md:h-64 rounded-lg object-cover border-4 shadow-xl"
                      style={{ borderColor: displayThemeColor }}
                  />
                  {isEditableCharacter && (
                      <label
                          htmlFor="profileAvatarUpload"
                          className="absolute -bottom-3 -right-3 bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-full cursor-pointer shadow-md transition-transform hover:scale-110 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:ring-offset-2 dark:focus-within:ring-offset-neutral-800"
                          title="Cambiar imagen principal"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                          </svg>
                          <input
                              type="file" id="profileAvatarUpload" className="sr-only" accept="image/*"
                              onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                      const file = e.target.files[0];
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                          const updatedAesthetics = { ...character.aesthetics, imageUrl: reader.result as string };
                                          const updatedChar = {...character, aesthetics: updatedAesthetics};
                                          setCharacter(updatedChar);
                                          if (updateCharacterInStorage(updatedChar)) {
                                            showToast("Imagen principal actualizada y guardada.", "success");
                                          } else {
                                            showToast("Imagen principal actualizada (no persistirá).", "info");
                                          }
                                      };
                                      reader.readAsDataURL(file);
                                  }
                              }}
                          />
                      </label>
                  )}
              </div>
            )}
            {!aesthetics.imageUrl && isEditableCharacter && (
              <div className="relative flex-shrink-0 w-40 h-52 md:w-48 md:h-64 rounded-lg bg-neutral-200 dark:bg-neutral-700 flex items-center justify-center border-4 border-dashed" style={{borderColor: displayThemeColor}}>
                  <label htmlFor="profileAvatarUploadEmpty" className="text-center cursor-pointer p-4">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-neutral-400 dark:text-neutral-500 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">Subir Imagen</span>
                      <input type="file" id="profileAvatarUploadEmpty" className="sr-only" accept="image/*"
                          onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                  const file = e.target.files[0];
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                      const updatedAesthetics = { ...character.aesthetics, imageUrl: reader.result as string };
                                      const updatedChar = {...character, aesthetics: updatedAesthetics};
                                      setCharacter(updatedChar);
                                      if(updateCharacterInStorage(updatedChar)) {
                                        showToast("Imagen principal añadida y guardada.", "success");
                                      } else {
                                        showToast("Imagen principal añadida (no persistirá).", "info");
                                      }
                                  };
                                  reader.readAsDataURL(file);
                              }
                          }}
                      />
                  </label>
              </div>
            )}
            <div className="flex-grow text-center md:text-left md:pl-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold" style={{ color: displayThemeColor }}>
                {identity.name}
              </h1>
              <p className={`text-xl md:text-2xl font-semibold mt-1 ${isSheetDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                {identity.race} &bull; {identity.characterClass}
                {identity.nickname && <span className="block text-base italic opacity-80">"{identity.nickname}"</span>}
              </p>
              {world && (
                  <p className={`mt-2 text-sm ${isSheetDark ? 'text-neutral-400' : 'text-neutral-500'}`}>
                      Mundo: <Link to={`${PATHS.WORLD_PROFILE}/${world.id}`} className="font-medium hover:underline" style={{color: displayThemeColor, opacity: 0.85}}>{world.name}</Link>
                  </p>
              )}
              {identity.characterTags && identity.characterTags.length > 0 && (
                  <div className="mt-3">
                      <TagDisplay tags={identity.characterTags} themeColor={displayThemeColor} />
                  </div>
              )}
            </div>
             <div className="flex flex-col sm:flex-row md:flex-col gap-3 self-center md:self-start mt-4 md:mt-0 flex-shrink-0">
                {isEditableCharacter && (
                  <Button
                    onClick={() => navigate(PATHS.CREATOR, { state: { characterToLoad: character, worldId: character.worldId }})}
                    variant="primary"
                    size="md"
                    className="w-full sm:w-auto md:w-full"
                    style={{backgroundColor: displayThemeColor, borderColor: displayThemeColor, color: aesthetics.sheetStyle === SheetTheme.Dark || aesthetics.sheetStyle === SheetTheme.Game ? '#FFFFFF' : (displayThemeColor === '#f59e0b' /*Cleric Yellow*/ || displayThemeColor === '#ca8a04' /*Paladin Yellow*/ ? '#000000' : '#FFFFFF')}}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Editar Personaje
                  </Button>
                )}
                <Button
                    onClick={handleTakeProfileScreenshot}
                    variant="secondary"
                    size="md"
                    className="w-full sm:w-auto md:w-full"
                    disabled={isTakingScreenshot}
                >
                    {isTakingScreenshot ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Capturando...
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2-2H5a2 2 0 01-2-2V9z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Tomar Captura
                        </>
                    )}
                </Button>
                 {isEditableCharacter && (
                    <Button onClick={handleRestoreDefaultLayout} variant="ghost" size="sm" className="w-full sm:w-auto md:w-full text-xs">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 00-15.357-2m15.357 2H15" /></svg>
                        Restaurar Diseño
                    </Button>
                 )}
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-1">
          <div className={`flex border-b ${isSheetDark ? 'border-neutral-700' : 'border-neutral-300'}`}>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-3 px-5 font-semibold text-sm transition-colors focus:outline-none ${isSheetDark ? 'text-neutral-300' : 'text-neutral-600'}
                ${activeTab === 'profile'
                  ? `border-b-2 text-opacity-100`
                  : `${isSheetDark ? 'hover:text-neutral-100 text-opacity-70' : 'hover:text-neutral-800 text-opacity-70'}`
                }`}
              style={activeTab === 'profile' ? {borderColor: displayThemeColor, color: displayThemeColor} : {}}
              aria-current={activeTab === 'profile'}
            >
              Perfil Detallado
            </button>
            <button
              onClick={() => setActiveTab('comics')}
              className={`py-3 px-5 font-semibold text-sm transition-colors focus:outline-none ${isSheetDark ? 'text-neutral-300' : 'text-neutral-600'}
                ${activeTab === 'comics'
                  ? `border-b-2 text-opacity-100`
                  : `${isSheetDark ? 'hover:text-neutral-100 text-opacity-70' : 'hover:text-neutral-800 text-opacity-70'}`
                }`}
              style={activeTab === 'comics' ? {borderColor: displayThemeColor, color: displayThemeColor} : {}}
              aria-current={activeTab === 'comics'}
            >
              Cómics ({comics?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('artGallery')}
              className={`py-3 px-5 font-semibold text-sm transition-colors focus:outline-none ${isSheetDark ? 'text-neutral-300' : 'text-neutral-600'}
                ${activeTab === 'artGallery'
                  ? `border-b-2 text-opacity-100`
                  : `${isSheetDark ? 'hover:text-neutral-100 text-opacity-70' : 'hover:text-neutral-800 text-opacity-70'}`
                }`}
              style={activeTab === 'artGallery' ? {borderColor: displayThemeColor, color: displayThemeColor} : {}}
              aria-current={activeTab === 'artGallery'}
            >
              Galería de Arte ({artGallery?.length || 0})
            </button>
          </div>
        </div>

        <main className="max-w-7xl mx-auto py-8 px-4 md:px-8">
          {activeTab === 'profile' && (
            <div className="space-y-4 profile-layout-container">
              {profileLayout.map((row, rowIndex) => (
                <div 
                  key={row.id} 
                  className={`profile-row flex flex-col md:flex-row gap-4 relative
                    ${ getDropIndicatorClass(dropTargetInfo?.type === 'beforeRow' && dropTargetInfo.rowId === row.id) }
                  `}
                  style={ dropTargetInfo?.type === 'beforeRow' && dropTargetInfo.rowId === row.id ? { borderColor: displayThemeColor, backgroundColor: `${displayThemeColor}1A` } : {}}
                  onDragOver={(e) => handleDragOver(e, row.id, undefined, 'beforeRow')}
                  onDrop={handleDrop}
                >
                  {dropTargetInfo?.type === 'beforeRow' && dropTargetInfo.rowId === row.id && (
                      <div className="absolute -top-2 left-0 right-0 h-8 bg-opacity-20 border-2 border-dashed rounded-md pointer-events-none z-0 flex items-center justify-center text-xs" style={{borderColor: displayThemeColor, backgroundColor: `${displayThemeColor}20`, color: displayThemeColor}}>Insertar Fila Aquí</div>
                  )}
                  {row.sections.map((sectionLayout, sectionIndex) => (
                    <div
                      key={sectionLayout.id}
                      draggable={isEditableCharacter}
                      onDragStart={(e) => isEditableCharacter && handleDragStart(e, sectionLayout, row.id, sectionIndex)}
                      onDragOver={(e) => {
                          e.stopPropagation();
                          if (!isEditableCharacter) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const isLeftHalf = e.clientX < rect.left + rect.width / 2;
                          handleDragOver(e, row.id, sectionLayout.id, isLeftHalf ? 'inRowLeft' : 'inRowRight');
                      }}
                      onDrop={(e) => { e.stopPropagation(); isEditableCharacter && handleDrop(e); }}
                      onDragEnd={isEditableCharacter ? handleDragEnd : undefined}
                      className={`profile-section-item relative transition-all duration-150 ease-in-out rounded-lg group
                                  ${getSectionWidthClass(sectionLayout.widthFraction)}
                                  ${draggedItem?.sectionLayout.id === sectionLayout.id ? 'opacity-30 scale-95 shadow-2xl z-10' : ''}
                                  ${dropTargetInfo?.rowId === row.id && dropTargetInfo?.sectionId === sectionLayout.id ? `ring-2 ring-dashed ring-offset-2 dark:ring-offset-neutral-900` : ''}
                                `}
                       style={dropTargetInfo?.rowId === row.id && dropTargetInfo?.sectionId === sectionLayout.id ? { outline: `2px dashed ${displayThemeColor}`, outlineOffset: '2px', borderColor: displayThemeColor } : {borderColor: 'transparent'}}
                    >
                     {isEditableCharacter && (
                      <div 
                        className="drag-handle absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2.5 px-3 py-0.5 bg-neutral-300 dark:bg-neutral-600 text-neutral-600 dark:text-neutral-300 text-[10px] font-medium rounded-full cursor-grab active:cursor-grabbing select-none z-20 shadow opacity-0 group-hover:opacity-70 hover:!opacity-100 transition-opacity"
                        style={{borderColor: displayThemeColor, borderWidth: '1px'}}
                      >
                        Arrastrar
                      </div>
                     )}
                       <div className="pt-3 h-full"> {/* Added h-full here */}
                         {sectionRenderMap[sectionLayout.key] ? sectionRenderMap[sectionLayout.key]() : <div className="p-4 bg-red-100 text-red-700 rounded-md">Error: Sección "{sectionLayout.key}" no encontrada.</div>}
                       </div>
                        {dropTargetInfo?.rowId === row.id && dropTargetInfo?.sectionId === sectionLayout.id && (
                            <>
                                {dropTargetInfo.type === 'inRowLeft' && <div className="absolute inset-y-0 left-0 w-1/2 bg-opacity-10 border-2 border-dashed rounded-l-md pointer-events-none z-0" style={{borderColor: displayThemeColor, backgroundColor: `${displayThemeColor}10`}}></div>}
                                {dropTargetInfo.type === 'inRowRight' && <div className="absolute inset-y-0 right-0 w-1/2 bg-opacity-10 border-2 border-dashed rounded-r-md pointer-events-none z-0" style={{borderColor: displayThemeColor, backgroundColor: `${displayThemeColor}10`}}></div>}
                            </>
                        )}
                    </div>
                  ))}
                </div>
              ))}
               {isEditableCharacter && (
                <div 
                    className={`relative mt-6 py-6 border-2 border-dashed rounded-lg transition-colors
                                ${ getDropIndicatorClass(!dropTargetInfo || (dropTargetInfo.type === 'afterRow' && !dropTargetInfo.rowId)) }
                              `}
                    style={ (!dropTargetInfo || (dropTargetInfo.type === 'afterRow' && !dropTargetInfo.rowId)) ? { borderColor: displayThemeColor, backgroundColor: `${displayThemeColor}1A` } : {borderColor: isSheetDark ? 'rgb(64 64 64)' : 'rgb(229 231 235)'}}
                    onDragOver={(e) => handleDragOver(e, undefined, undefined, 'afterRow')}
                    onDrop={handleDrop}
                >
                    <p className="text-center text-sm text-neutral-500 dark:text-neutral-400 pointer-events-none">
                        Arrastra aquí para crear una nueva fila al final
                    </p>
                </div>
               )}
            </div>
          )}

          {activeTab === 'comics' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Biblioteca de Cómics del Personaje</h2>
                {isEditableCharacter && (
                  <Button onClick={() => setIsAddComicModalOpen(true)} variant="primary" size="md" style={{backgroundColor: displayThemeColor}}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Añadir Nuevo Cómic
                  </Button>
                )}
              </div>
              {comics && comics.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {comics.map(comic => (
                    <ComicCard key={comic.id} comic={comic} themeColor={displayThemeColor} isSheetDark={isSheetDark} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white dark:bg-neutral-800 rounded-lg shadow">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-neutral-400 dark:text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                    <h3 className="mt-3 text-xl font-medium text-neutral-700 dark:text-neutral-200">Aún no hay cómics</h3>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        {isEditableCharacter ? "Añade el primer cómic para este personaje." : "Este personaje aún no tiene cómics en su biblioteca."}
                    </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'artGallery' && (
             <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Galería de Arte del Personaje</h2>
                {isEditableCharacter && (
                  <Button onClick={() => setIsAddArtPieceModalOpen(true)} variant="primary" size="md" style={{backgroundColor: displayThemeColor}}>
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M5.5 13a3.5 3.5 0 01-.369-6.98L7.5 4.5M5.5 13V8.25m6.06-2.583a3.501 3.501 0 00-5.653 2.527m5.653-2.527L13.5 4.5m2.05 4.083A3.5 3.5 0 0117.5 13h-2.131M15.55 8.583L17.5 6.5m-12 6.5a3.5 3.5 0 013.5-3.5h2.131m0 0A3.5 3.5 0 015.5 13m2.131-3.5L5.5 11.5m6.06 2.583L13.5 11.5" />
                         <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    </svg>
                    Añadir Nueva Obra
                  </Button>
                )}
              </div>
               {artGallery && artGallery.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                  {artGallery.map(artPiece => (
                    <ArtPieceCard 
                        key={artPiece.id} 
                        artPiece={artPiece} 
                        themeColor={displayThemeColor} 
                        isSheetDark={isSheetDark}
                        isEditable={isEditableCharacter}
                        onDelete={handleDeleteArtPiece}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white dark:bg-neutral-800 rounded-lg shadow">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-neutral-400 dark:text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <h3 className="mt-3 text-xl font-medium text-neutral-700 dark:text-neutral-200">Galería Vacía</h3>
                     <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        {isEditableCharacter ? "Sube las obras de arte de este personaje." : "Este personaje aún no tiene arte en su galería."}
                    </p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <AddComicModal
        isOpen={isAddComicModalOpen}
        onClose={() => setIsAddComicModalOpen(false)}
        onAddComic={handleAddComic}
      />
      <AddArtPieceModal
        isOpen={isAddArtPieceModalOpen}
        onClose={() => setIsAddArtPieceModalOpen(false)}
        onAddArtPiece={handleAddArtPiece}
      />
    </div>
  );
};
