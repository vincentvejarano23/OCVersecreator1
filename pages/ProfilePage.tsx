
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserProfile, Character, DEFAULT_USER_PROFILE } from '../types';
import { LOCAL_STORAGE_USER_PROFILE_KEY, LOCAL_STORAGE_SAVED_CHARACTERS_KEY, PATHS } from '../constants';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Toast } from '../components/ui/Toast';
import { SavedCharacterCard } from '../components/SavedCharacterCard'; // For recent characters

const TagDisplayList: React.FC<{ tags: string[]; themeColor?: string; defaultBg?: string; defaultText?: string; title?: string; emptyText?: string }> = 
  ({ tags, themeColor = '#6366f1', defaultBg = 'bg-indigo-100 dark:bg-indigo-900/30', defaultText = 'text-indigo-700 dark:text-indigo-300', title, emptyText }) => {
  if (!tags || tags.length === 0) {
    return emptyText ? <p className="text-sm italic text-neutral-500 dark:text-neutral-400">{emptyText}</p> : null;
  }
  return (
    <div>
      {title && <h3 className="text-sm font-semibold text-neutral-600 dark:text-neutral-300 mb-2">{title}</h3>}
      <div className="flex flex-wrap gap-2">
        {tags.map(tag => (
          <span
            key={tag}
            className={`text-xs font-medium px-3 py-1.5 rounded-full ${defaultBg} ${defaultText}`}
            style={themeColor ? { backgroundColor: `${themeColor}25`, color: themeColor, borderColor: `${themeColor}50`, borderWidth: '1px' } : {}}
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
};

const MiniCharacterCard: React.FC<{character: Character, onViewProfile: (char: Character) => void}> = ({character, onViewProfile}) => {
    return (
        <div 
            onClick={() => onViewProfile(character)}
            className="p-3 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer flex items-center space-x-3"
            style={{borderColor: character.aesthetics.themeColor, borderLeftWidth: '3px'}}
        >
            {character.aesthetics.imageUrl ? (
                <img src={character.aesthetics.imageUrl} alt={character.identity.name} className="w-12 h-12 rounded-md object-cover flex-shrink-0"/>
            ) : (
                <div className="w-12 h-12 rounded-md bg-neutral-300 dark:bg-neutral-600 flex items-center justify-center text-neutral-500 dark:text-neutral-400 text-lg font-bold flex-shrink-0">
                    {character.identity.name.substring(0,1)}
                </div>
            )}
            <div>
                <h4 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 truncate">{character.identity.name}</h4>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{character.identity.race} - {character.identity.characterClass}</p>
            </div>
        </div>
    )
}


export const ProfilePage: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [initialProfileLoaded, setInitialProfileLoaded] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [isEditingTags, setIsEditingTags] = useState(false);
  const [tempUsername, setTempUsername] = useState(DEFAULT_USER_PROFILE.username);
  const [tempBio, setTempBio] = useState(DEFAULT_USER_PROFILE.bio || '');
  const [tempCreatorTags, setTempCreatorTags] = useState(DEFAULT_USER_PROFILE.creatorTags.join(', '));
  
  const [characterCount, setCharacterCount] = useState(0);
  const [comicCount, setComicCount] = useState(0);
  const [artPieceCount, setArtPieceCount] = useState(0);
  const [aggregatedCharacterTags, setAggregatedCharacterTags] = useState<string[]>([]);
  const [recentCharacters, setRecentCharacters] = useState<Character[]>([]);
  
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('info');
  const navigate = useNavigate();

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage(message);
    setToastType(type);
  };

  useEffect(() => {
    try {
      const profileRaw = localStorage.getItem(LOCAL_STORAGE_USER_PROFILE_KEY);
      if (profileRaw) {
        const loadedProfile = JSON.parse(profileRaw) as UserProfile;
        setUserProfile(prev => ({...prev, ...loadedProfile, creatorTags: loadedProfile.creatorTags || []}));
        setTempUsername(loadedProfile.username || DEFAULT_USER_PROFILE.username);
        setTempBio(loadedProfile.bio || '');
        setTempCreatorTags((loadedProfile.creatorTags || []).join(', '));
      } else {
        localStorage.setItem(LOCAL_STORAGE_USER_PROFILE_KEY, JSON.stringify(DEFAULT_USER_PROFILE));
         setUserProfile(DEFAULT_USER_PROFILE);
         setTempUsername(DEFAULT_USER_PROFILE.username);
         setTempBio(DEFAULT_USER_PROFILE.bio || '');
         setTempCreatorTags(DEFAULT_USER_PROFILE.creatorTags.join(', '));
      }
    } catch (error) {
      console.error("Error cargando perfil de usuario:", error);
      showToast("Error al cargar el perfil.", "error");
      setUserProfile(DEFAULT_USER_PROFILE);
      setTempUsername(DEFAULT_USER_PROFILE.username);
      setTempBio(DEFAULT_USER_PROFILE.bio || '');
      setTempCreatorTags(DEFAULT_USER_PROFILE.creatorTags.join(', '));
    }
    setInitialProfileLoaded(true);
  }, []);

  useEffect(() => {
    try {
      const charactersRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
      if (charactersRaw) {
        const characters: Character[] = JSON.parse(charactersRaw);
        setCharacterCount(characters.length);
        const totalComics = characters.reduce((sum, char) => sum + (char.comics?.length || 0), 0);
        setComicCount(totalComics);
        const totalArtPieces = characters.reduce((sum, char) => sum + (char.artGallery?.length || 0), 0);
        setArtPieceCount(totalArtPieces);

        const allCharTags = characters.flatMap(char => char.identity.characterTags || []);
        setAggregatedCharacterTags([...new Set(allCharTags)].sort().slice(0, 15)); // Show up to 15 unique tags
        
        // Assuming characters might have a lastModified timestamp or are stored in order of creation/edit
        // For simplicity, taking the last 3 added/saved. A real app might need a timestamp.
        setRecentCharacters(characters.slice(-3).reverse());
      }
    } catch (error) {
      console.error("Error calculando estadísticas:", error);
    }
  }, [userProfile]); 

  const handleSaveProfile = useCallback(() => {
    if (!initialProfileLoaded) return; 

    const creatorTagsArray = tempCreatorTags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    const updatedProfile: UserProfile = {
      ...userProfile,
      username: tempUsername.trim() === '' ? DEFAULT_USER_PROFILE.username : tempUsername.trim(),
      bio: tempBio.trim(),
      creatorTags: creatorTagsArray,
    };
    try {
      localStorage.setItem(LOCAL_STORAGE_USER_PROFILE_KEY, JSON.stringify(updatedProfile));
      setUserProfile(updatedProfile); 
      setIsEditingBio(false); 
      setIsEditingTags(false);
      showToast("Perfil guardado con éxito.", "success");
      document.dispatchEvent(new CustomEvent('profileUpdated')); // Notify Navbar
    } catch (error) {
      console.error("Error guardando perfil de usuario:", error);
      showToast("Error al guardar el perfil.", "error");
    }
  }, [userProfile, tempUsername, tempBio, tempCreatorTags, initialProfileLoaded]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
       if (file.size > 1 * 1024 * 1024) { // 1MB limit for avatar
        showToast("El avatar es demasiado grande. Máximo 1MB.", "error");
        e.target.value = ''; 
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const creatorTagsArray = tempCreatorTags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
        const updatedProfile = { 
            ...userProfile, 
            avatarUrl: reader.result as string, 
            username: tempUsername, 
            bio: tempBio,
            creatorTags: creatorTagsArray
        };
        setUserProfile(updatedProfile); 
        try {
            localStorage.setItem(LOCAL_STORAGE_USER_PROFILE_KEY, JSON.stringify(updatedProfile));
            showToast("Avatar actualizado y perfil guardado.", "success");
            document.dispatchEvent(new CustomEvent('profileUpdated')); // Notify Navbar
        } catch (error) {
            console.error("Error guardando avatar:", error);
            showToast("Error al guardar el nuevo avatar.", "error");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleViewCharacterProfile = (characterToView: Character) => {
    navigate(`${PATHS.CHARACTER_PROFILE}/${characterToView.id}`, { state: { character: characterToView, isFromMyCharacters: true } });
  };


  if (!initialProfileLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <svg className="animate-spin h-10 w-10 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} type={toastType}/>
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 sm:text-5xl md:text-6xl">
          Mi Perfil de Creador
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-xl text-neutral-600 dark:text-neutral-300">
          Gestiona tu identidad en OCVerse y revisa tus creaciones.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Profile Info - Spans 2 columns on lg screens */}
        <Card darkMode className="lg:col-span-2 shadow-2xl bg-white dark:bg-neutral-800">
          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-center sm:flex-row sm:items-center mb-8">
              <div className="relative mb-6 sm:mb-0 sm:mr-8 flex-shrink-0">
                <img
                  src={userProfile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.username)}&background=6366f1&size=128&color=fff&font-size=0.33&bold=true`}
                  alt="Avatar"
                  className="w-32 h-32 md:w-36 md:h-36 rounded-full object-cover shadow-lg border-4 border-white dark:border-neutral-700"
                />
                <label
                  htmlFor="avatarUpload"
                  className="absolute bottom-1 right-1 bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-full cursor-pointer shadow-md transition-transform hover:scale-110 focus-within:ring-2 focus-within:ring-indigo-400 focus-within:ring-offset-2 dark:focus-within:ring-offset-neutral-800"
                  title="Cambiar avatar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                  <input type="file" id="avatarUpload" className="sr-only" accept="image/*" onChange={handleAvatarUpload} />
                </label>
              </div>
              <div className="flex-grow text-center sm:text-left">
                 <Input
                    label="Nombre de Usuario"
                    id="username"
                    value={tempUsername}
                    onChange={(e) => setTempUsername(e.target.value)}
                    className="text-2xl font-bold !py-1 !px-2 dark:bg-neutral-700/50" 
                    inputMode="text"
                  />
              </div>
            </div>
            
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="bio" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Biografía
                </label>
                {!isEditingBio && (
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingBio(true)} className="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-neutral-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Editar
                  </Button>
                )}
              </div>
              {isEditingBio ? (
                <Textarea
                  id="bio"
                  value={tempBio}
                  onChange={(e) => setTempBio(e.target.value)}
                  rows={4}
                  placeholder="Cuéntanos un poco sobre ti y tu pasión por crear..."
                  className="dark:bg-neutral-700/50"
                />
              ) : (
                <div className="p-4 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg min-h-[7rem] whitespace-pre-wrap text-sm text-neutral-700 dark:text-neutral-200 leading-relaxed">
                  {userProfile.bio || <span className="italic text-neutral-400 dark:text-neutral-500">Aún no has añadido una biografía. ¡Anímate a compartir algo sobre ti!</span>}
                </div>
              )}
            </div>
            
            <div className="mb-8">
                <div className="flex justify-between items-center mb-2">
                    <label htmlFor="creatorTagsInput" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
                        Mis Intereses / Etiquetas de Creador
                    </label>
                    {!isEditingTags && (
                        <Button variant="ghost" size="sm" onClick={() => setIsEditingTags(true)} className="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-neutral-700">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                             <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                           </svg>
                           Editar Etiquetas
                        </Button>
                    )}
                </div>
                {isEditingTags ? (
                    <Input
                        id="creatorTagsInput"
                        value={tempCreatorTags}
                        onChange={(e) => setTempCreatorTags(e.target.value)}
                        placeholder="Ej: Fantasía, Escritura Creativa, Arte Digital, Rol..."
                        className="dark:bg-neutral-700/50"
                    />
                ) : (
                    <div className="p-3 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg min-h-[3rem]">
                        <TagDisplayList tags={userProfile.creatorTags} themeColor="#0d9488" emptyText="Añade etiquetas para describir tus intereses como creador." />
                    </div>
                )}
            </div>

            <div className="mt-8 text-right">
              <Button onClick={handleSaveProfile} variant="primary" size="md" className="transform hover:scale-105">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Guardar Cambios
              </Button>
            </div>
          </div>
        </Card>

        {/* Sidebar for Stats and Quick Links */}
        <div className="space-y-8">
          <Card darkMode className="shadow-xl bg-white dark:bg-neutral-800">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-indigo-600 dark:text-indigo-400 mb-5">Mis Estadísticas</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg">
                  <span className="font-medium text-neutral-700 dark:text-neutral-200">Personajes Creados</span>
                  <span className="font-bold text-2xl text-indigo-600 dark:text-indigo-400">{characterCount}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg">
                  <span className="font-medium text-neutral-700 dark:text-neutral-200">Cómics en Biblioteca</span>
                  <span className="font-bold text-2xl text-indigo-600 dark:text-indigo-400">{comicCount}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-neutral-100 dark:bg-neutral-700/50 rounded-lg">
                  <span className="font-medium text-neutral-700 dark:text-neutral-200">Obras de Arte</span>
                  <span className="font-bold text-2xl text-indigo-600 dark:text-indigo-400">{artPieceCount}</span>
                </div>
              </div>
            </div>
          </Card>
           
          <Card darkMode className="shadow-xl bg-white dark:bg-neutral-800">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-indigo-600 dark:text-indigo-400 mb-5">Personajes Recientes</h2>
              {recentCharacters.length > 0 ? (
                <div className="space-y-3">
                    {recentCharacters.map(char => (
                        <MiniCharacterCard key={char.id} character={char} onViewProfile={handleViewCharacterProfile} />
                    ))}
                </div>
              ) : (
                <p className="text-sm italic text-neutral-500 dark:text-neutral-400">Aún no has guardado personajes.</p>
              )}
            </div>
          </Card>
          
          <Card darkMode className="shadow-xl bg-white dark:bg-neutral-800">
            <div className="p-6">
                 <TagDisplayList 
                    tags={aggregatedCharacterTags} 
                    themeColor="#be185d" 
                    title="Temas Comunes en mis Creaciones"
                    emptyText="Aún no hay etiquetas en tus personajes guardados."
                  />
            </div>
          </Card>

          <Card darkMode className="shadow-xl bg-white dark:bg-neutral-800">
             <div className="p-6">
              <h2 className="text-xl font-semibold text-indigo-600 dark:text-indigo-400 mb-5">Accesos Rápidos</h2>
              <div className="space-y-3">
                <Button variant="secondary" size="md" className="w-full justify-start text-left py-3" onClick={() => navigate(PATHS.MY_CHARACTERS)}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                  </svg>
                  Mi Biblioteca de Personajes
                </Button>
                <Button variant="secondary" size="md" className="w-full justify-start text-left py-3" onClick={() => navigate(PATHS.CREATOR)}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  Crear Nuevo Personaje
                </Button>
                 <Button variant="secondary" size="md" className="w-full justify-start text-left py-3" onClick={() => navigate(PATHS.GALLERY)}>
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                     <path d="M7 2a1 1 0 00-.707 1.707L8.586 6H4a1 1 0 000 2h4.586l-2.293 2.293A1 1 0 107.707 11.707l3.5-3.5a1 1 0 000-1.414l-3.5-3.5A1 1 0 007 2zM12.293 8.293a1 1 0 000 1.414L14.586 12H10a1 1 0 100 2h4.586l-2.293 2.293a1 1 0 001.414 1.414l3.5-3.5a1 1 0 000-1.414l-3.5-3.5a1 1 0 00-1.414 0z" />
                   </svg>
                  Explorar Galería Pública
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
