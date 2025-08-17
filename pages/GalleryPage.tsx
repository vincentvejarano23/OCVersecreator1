
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Character, DEFAULT_CHARACTER, SheetTheme, DEFAULT_NARRATIVE, DEFAULT_BELIEFS, DEFAULT_PRIORITIES, SheetLayout, 
    CharacterIdentity, GalleryItem, GalleryItemType, GalleryFilters, World, Comic, 
    DEFAULT_CHARACTER_IDENTITY, DEFAULT_AESTHETICS, DEFAULT_CHARACTER_BASE_ATTRIBUTES, DEFAULT_SKILLS,
    DEFAULT_PSYCHOLOGICAL_TRAITS, DEFAULT_SOCIAL_TRAITS, DEFAULT_CHARACTER_OPTIONAL_FEATURES, DEFAULT_WORLD
} from '../types';
import { FilterControls } from '../components/ui/FilterControls';
import { GalleryItemCard } from '../components/GalleryItemCard';
import { GalleryItemDetailModal } from '../components/ui/GalleryItemDetailModal';
import { PATHS, PREDEFINED_WORLDS, LOCAL_STORAGE_USER_WORLDS_KEY, LOCAL_STORAGE_SAVED_CHARACTERS_KEY, DEFAULT_THEME_COLOR } from '../constants';
import { landingPageCharactersData, landingPageWorldsData, landingPageComicsData, GallerySourceItem } from '../constants/galleryData'; 

// MOCK_CHARACTERS_ES is defined here as it was in the original file.
// DEFAULT_CHARACTER has isPublic: true, so these will be public unless overridden.
export const MOCK_CHARACTERS_ES: Character[] = [
  {
    ...DEFAULT_CHARACTER,
    id: 'gallery-1', 
    worldId: PREDEFINED_WORLDS.find(w => w.name === "La Tierra")?.id || 'world-predefined-tierra', 
    identity: {
      name: 'Valerius Filotormenta',
      nickname: 'El Justiciero Sombrío',
      age: 35,
      gender: 'Masculino',
      race: 'Humano (Imperiano)',
      characterClass: 'Paladín Caído / Vigilante',
      alignment: 'Legal Neutral (con tendencias al Caos por necesidad)',
      originLocation: 'Antigua Capital Imperial, Sector Primus',
      characterTags: ["Paladín Caído", "Vigilante", "Humano", "Imperiano", "Justicia Oscura"],
      languagesSpoken: ["Común", "Imperial"],
      affiliations: ["Guardia Pretoriana (Exiliado)", "Los Sin Estandarte"],
    } as CharacterIdentity,
    aesthetics: {
      imageUrl: 'https://i.pinimg.com/736x/0f/c3/83/0fc383978eb7efabe98d08256b3a0172.jpg',
      themeColor: '#4b5563', 
      sheetStyle: SheetTheme.Dark,
      sheetLayout: 'poster', 
    },
    narrative: {
      ...DEFAULT_NARRATIVE,
      personality: 'Severo, atormentado y con un inquebrantable, aunque retorcido, sentido del honor...',
      backstory: 'Antaño un celebrado Alto Lord Comandante...',
    },
  },
  {
    ...DEFAULT_CHARACTER,
    id: 'gallery-2',
    worldId: PREDEFINED_WORLDS.find(w => w.name.toLowerCase().includes("aethelgard"))?.id || 'world-predefined-aethelgard', 
    identity: {
      name: 'Lyra "Lux" Susurraviento',
      race: 'Semielfa (Linaje Estelar)',
      characterClass: 'Tecno-Pícara / Infiltradora Sombra',
      age: 22,
      alignment: 'Caótica Neutral (con un corazón de oro escondido)',
      nickname: 'Lux, La Chispa Espectral',
      gender: 'Femenino',
      originLocation: 'Neo-Veridia, Distrito Espectral',
      characterTags: ["Semielfa", "Tecno-Pícara", "Cyberpunk", "Infiltradora", "Espíritu Libre"],
      languagesSpoken: ["Común Urbano", "Tecno-jerga", "Élfico Antiguo (fragmentos)"],
      affiliations: ["Los Espectros de Neón", "Red de Información Clandestina 'Cipher'"],
    } as CharacterIdentity,
     aesthetics: {
      imageUrl: 'https://i.pinimg.com/736x/07/b6/d9/07b6d9549c67c539c5de90e40f9c17e6.jpg',
      themeColor: '#ec4899', 
      sheetStyle: SheetTheme.Light,
      sheetLayout: 'poster',
    },
    narrative: {
      ...DEFAULT_NARRATIVE,
      personality: 'Astuta, ágil, ingeniosa y con una energía eléctrica...',
      backstory: 'Huérfana desde joven en las laberínticas y peligrosas calles de Neo-Veridia...',
    },
  },
  {
    ...DEFAULT_CHARACTER,
    id: 'gallery-3',
    worldId: PREDEFINED_WORLDS.find(w => w.name.toLowerCase().includes("aethelgard"))?.id || 'world-predefined-aethelgard', 
    identity: {
      name: 'Grok Puñohierro',
      nickname: 'El Que Habla con los Espíritus del Acero',
      age: 42,
      gender: 'Masculino',
      race: 'Orco (Forjado en Ceniza)',
      characterClass: 'Chamán / Guardián Ancestral Tecnoarcanista',
      alignment: 'Neutral Bueno',
      originLocation: 'Montañas Espalda de Dragón, Ruinas de Tecno-ciudad Antigua',
      characterTags: ["Orco", "Chamán", "Tecnoarcanista", "Guardián", "Espiritual"],
      languagesSpoken: ["Orco Tribal", "Común Fragmentado", "Binario Básico (entendido, no hablado)"],
      affiliations: ["Tribu Puñohierro", "Conclave de los Susurros de la Tierra"],
    } as CharacterIdentity,
    aesthetics: {
      imageUrl: 'https://i.pinimg.com/736x/37/d7/98/37d79864e90029a63a37ede34c680c4d.jpg',
      themeColor: '#166534', 
      sheetStyle: SheetTheme.Game,
      sheetLayout: 'poster',
    },
     narrative: {
      ...DEFAULT_NARRATIVE,
      personality: 'Grok es un orco imponente pero de sorprendente serenidad y profunda sabiduría...',
      backstory: 'Nacido en la tribu Puñohierro, que habita en las ruinas de una antigua ciudad tecnológica...',
    },
  }
];

export const GalleryPage: React.FC = () => {
  const navigate = useNavigate();
  const [allGalleryItems, setAllGalleryItems] = useState<GalleryItem[]>([]);
  const [filters, setFilters] = useState<GalleryFilters>({ searchTerm: '', selectedType: 'all' });
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [worldsMap, setWorldsMap] = useState<Record<string, string>>({});


  useEffect(() => {
    let combinedItems: GalleryItem[] = [];
    const tempWorldsMap: Record<string, string> = {};

    // 1. Load Predefined and User Worlds for the map
    const userWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
    const userWorlds: World[] = userWorldsRaw ? JSON.parse(userWorldsRaw) : [];
    const allWorldsForMap: World[] = [...PREDEFINED_WORLDS, ...userWorlds];
    allWorldsForMap.forEach(world => {
        tempWorldsMap[world.id] = world.name;
    });
    setWorldsMap(tempWorldsMap);

    // 2. Process Predefined Characters (MOCK_CHARACTERS_ES)
    const characterItemsFromMocks: GalleryItem[] = MOCK_CHARACTERS_ES
        .filter(char => char.isPublic !== false) // Default to true if undefined, explicitly check for false
        .map(char => ({
            id: char.id,
            type: 'character' as GalleryItemType,
            imageUrl: char.aesthetics.imageUrl,
            title: char.identity.name,
            creator: char.identity.originLocation || 'Origen Desconocido',
            description: char.narrative.personality || char.narrative.backstory || 'Un personaje intrigante.',
            tags: char.identity.characterTags || [],
            worldName: tempWorldsMap[char.worldId] || 'Mundo Desconocido',
            sourceData: char, 
            isPublic: char.isPublic !== false,
    }));
    combinedItems.push(...characterItemsFromMocks);

    // 3. Process Landing Page Characters (assumed public)
    const charactersFromLandingPage: GalleryItem[] = landingPageCharactersData.map(item => {
      const characterId = `gallery-lp-char-${item.id}`;
      let assignedWorldId: string = PREDEFINED_WORLDS.length > 0 ? PREDEFINED_WORLDS[0].id : 'world-emergency-fallback';
      
      const fullCharacter: Character = {
        ...DEFAULT_CHARACTER,
        id: characterId,
        worldId: assignedWorldId, 
        isPublic: true,
        identity: { ...DEFAULT_CHARACTER_IDENTITY, name: item.title, originLocation: item.author, characterTags: item.title.toLowerCase().split(' ').filter(t => t.length > 1).concat(item.author.toLowerCase().split(' ')).slice(0, 5) },
        aesthetics: { ...DEFAULT_AESTHETICS, imageUrl: item.imageUrl, themeColor: '#8b5cf6' },
        narrative: { ...DEFAULT_NARRATIVE, personality: item.description, backstory: `Este personaje, ${item.title}, fue concebido por ${item.author}. ${item.description.substring(0,150)}...` },
      };
      return {
        id: characterId, type: 'character' as GalleryItemType, imageUrl: item.imageUrl, title: item.title, creator: item.author,
        description: item.description, tags: fullCharacter.identity.characterTags, worldName: tempWorldsMap[fullCharacter.worldId] || 'Mundo Desconocido', sourceData: fullCharacter, isPublic: true,
      };
    });
    combinedItems.push(...charactersFromLandingPage.filter(lpChar => !combinedItems.find(ci => ci.id === lpChar.id)));


    // 4. Process User-Saved Characters from localStorage
    const savedCharsRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
    if (savedCharsRaw) {
        const savedChars: Character[] = JSON.parse(savedCharsRaw);
        const userCharacterItems: GalleryItem[] = savedChars
            .filter(char => char.isPublic === true) // Only include public user characters
            .map(char => ({
                id: char.id, type: 'character' as GalleryItemType, imageUrl: char.aesthetics.imageUrl, title: char.identity.name,
                creator: char.identity.originLocation || 'Usuario OCVerse', description: char.narrative.personality || char.narrative.backstory || 'Personaje creado por usuario.',
                tags: char.identity.characterTags || [], worldName: tempWorldsMap[char.worldId] || 'Mundo Desconocido', sourceData: char, isPublic: true,
            }));
        combinedItems.push(...userCharacterItems.filter(uc => !combinedItems.find(ci => ci.id === uc.id)));

        // Extract and add public comics from these public user characters
        savedChars.filter(char => char.isPublic === true).forEach(char => {
            (char.comics || []).filter(comic => comic.isPublic === true).forEach(comic => {
                if (!combinedItems.some(ci => ci.id === comic.id && ci.type === 'comic')) {
                    combinedItems.push({
                        id: comic.id, type: 'comic' as GalleryItemType, imageUrl: comic.coverImageUrl, title: comic.title,
                        creator: char.identity.name, // Character is the "creator" of the comic in this context
                        description: comic.description || `Un cómic de ${char.identity.name}.`, tags: [char.identity.name, comic.title, "cómic"], sourceData: comic, isPublic: true,
                    });
                }
            });
        });
    }
    
    // 5. Process Predefined Worlds (from landingPageWorldsData, mapped in constants.ts PREDEFINED_WORLDS)
    const predefinedWorldItems: GalleryItem[] = PREDEFINED_WORLDS
        .filter(world => world.isPredefined && world.isPublic !== false) // Assume predefined are public
        .map(worldDataSource => ({
            id: worldDataSource.id, type: 'world' as GalleryItemType, imageUrl: worldDataSource.planetIllustrationUrl || worldDataSource.mapImageUrl,
            title: worldDataSource.name, creator: 'OCVerse Predefinido', description: worldDataSource.originStory,
            tags: [worldDataSource.name, worldDataSource.universeType].filter(Boolean), sourceData: worldDataSource, isPublic: true,
    }));
    combinedItems.push(...predefinedWorldItems.filter(pw => !combinedItems.find(ci => ci.id === pw.id)));

    // 6. Process User-Saved Worlds from localStorage
    if (userWorldsRaw) { // Already fetched for worldsMap
        const userWorldItems: GalleryItem[] = userWorlds
            .filter(world => world.isPublic === true) // Only include public user worlds
            .map(world => ({
                id: world.id, type: 'world' as GalleryItemType, imageUrl: world.planetIllustrationUrl || world.mapImageUrl,
                title: world.name, creator: 'Usuario OCVerse', description: world.originStory,
                tags: [world.name, world.universeType].filter(Boolean), sourceData: world, isPublic: true,
            }));
        combinedItems.push(...userWorldItems.filter(uw => !combinedItems.find(ci => ci.id === uw.id)));
    }

    // 7. Process Landing Page Comics (assumed public)
    const landingComics: GalleryItem[] = landingPageComicsData.map(item => {
      const comicId = `gallery-lp-comic-${item.id}`;
      const comicDataSource: Comic = { id: comicId, title: item.title, description: item.description, coverImageUrl: item.imageUrl, isPublic: true };
      return {
        id: comicId, type: 'comic' as GalleryItemType, imageUrl: item.imageUrl, title: item.title, creator: item.author,
        description: item.description, tags: item.title.toLowerCase().split(' ').filter(t => t.length > 1).concat(item.author.toLowerCase().split(' ')).slice(0,5),
        sourceData: comicDataSource, isPublic: true,
      };
    });
    combinedItems.push(...landingComics.filter(lc => !combinedItems.find(ci => ci.id === lc.id && ci.type === 'comic')));
    
    // Remove duplicates just in case, preferring user-saved if IDs clash with landing page items
    const uniqueItems = Array.from(new Map(combinedItems.map(item => [item.id + item.type, item])).values());
    setAllGalleryItems(uniqueItems);

  }, []); 

  const filteredItems = useMemo(() => {
    return allGalleryItems.filter(item => {
      // Ensure item.isPublic is explicitly true for it to show.
      // If isPublic is undefined (e.g. old data or not set), it won't show.
      if (item.isPublic !== true) {
        return false;
      }
      const typeMatch = filters.selectedType === 'all' || item.type === filters.selectedType;
      const searchTermMatch = filters.searchTerm.trim() === '' ||
        item.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        item.creator.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(filters.searchTerm.toLowerCase()));
      return typeMatch && searchTermMatch;
    });
  }, [allGalleryItems, filters]);

  const handleCardClick = (item: GalleryItem) => {
    setSelectedItem(item);
  };

  const handleCloseModal = () => {
    setSelectedItem(null);
  };
  
  const handleViewMoreDetails = (item: GalleryItem) => {
    if (item.type === 'character' && (item.sourceData as Character)?.identity) { 
        navigate(`${PATHS.CHARACTER_PROFILE}/${item.id}`, { state: { character: item.sourceData as Character } });
    } else if (item.type === 'world' && (item.sourceData as World)?.universeType){ 
        navigate(`${PATHS.WORLD_PROFILE}/${item.id}`, { state: { world: item.sourceData as World }});
    } else if (item.type === 'comic' && (item.sourceData as Comic)?.title) {
        navigate(`${PATHS.COMIC_PROFILE}/${item.id}`, { state: { comic: item.sourceData as Comic }});
    }
    handleCloseModal();
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 sm:text-5xl md:text-6xl">
          Galería de Creaciones
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-neutral-600 dark:text-neutral-300">
          Explora un universo de personajes, mundos y cómics creados por la comunidad OCVerse.
        </p>
      </div>

      <FilterControls filters={filters} onFiltersChange={setFilters} />

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8 mt-8">
          {filteredItems.map(item => (
            <GalleryItemCard
              key={item.id + item.type} // Ensure unique key if IDs might overlap across types
              item={item}
              onClick={() => handleCardClick(item)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 mt-8">
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-neutral-400 dark:text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm0 0v2.5M15 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm0 0v2.5m-6 5.25v-2.5m3-2.5V15" />
          </svg>
          <h3 className="mt-3 text-xl font-medium text-neutral-800 dark:text-neutral-200">Nada por Aquí...</h3>
          <p className="mt-2 text-md text-neutral-500 dark:text-neutral-400">
            No se encontraron creaciones públicas que coincidan con tus filtros. ¡Intenta ajustar tu búsqueda o crea algo nuevo!
          </p>
        </div>
      )}

      {selectedItem && (
        <GalleryItemDetailModal
          item={selectedItem}
          onClose={handleCloseModal}
          onViewMore={() => handleViewMoreDetails(selectedItem)}
        />
      )}
    </div>
  );
};
