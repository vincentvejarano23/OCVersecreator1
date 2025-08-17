
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { CreatorPage } from './pages/CreatorPage';
import { GalleryPage } from './pages/GalleryPage';
import { SharedSheetPage } from './pages/SharedSheetPage';
import { MyCharactersPage } from './pages/MyCharactersPage';
import { CharacterProfilePage } from './pages/CharacterProfilePage';
import { ProfilePage } from './pages/ProfilePage';
import { LandingPage } from './pages/LandingPage'; // Import the new LandingPage
import { WorldSelectionPage } from './pages/WorldSelectionPage';
import { WorldCreatorPage } from './pages/WorldCreatorPage';
import { WorldProfilePage } from './pages/WorldProfilePage';
import { ComicProfilePage } from './pages/ComicProfilePage'; // Import ComicProfilePage
import { PATHS } from './constants';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-neutral-950">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path={PATHS.HOME} element={<LandingPage />} /> {/* New Landing Page as Home */}
            <Route path={PATHS.WORLD_SELECTION} element={<WorldSelectionPage />} /> {/* World Selection on its own path */}
            <Route path={PATHS.CREATOR} element={<CreatorPage />} />
            <Route path={PATHS.GALLERY} element={<GalleryPage />} />
            <Route path={`${PATHS.SHARE}`} element={<SharedSheetPage />} />
            <Route path={PATHS.MY_CHARACTERS} element={<MyCharactersPage />} />
            <Route path={`${PATHS.CHARACTER_PROFILE}/:characterId`} element={<CharacterProfilePage />} />
            <Route path={PATHS.PROFILE} element={<ProfilePage />} />
            <Route path={PATHS.WORLD_CREATOR} element={<WorldCreatorPage />} />
            <Route path={`${PATHS.WORLD_PROFILE}/:worldId`} element={<WorldProfilePage />} />
            <Route path={`${PATHS.COMIC_PROFILE}/:comicId`} element={<ComicProfilePage />} /> {/* Added route for comic profiles */}
          </Routes>
        </main>
        <footer className="bg-white dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 text-center p-6 text-xs border-t border-neutral-200 dark:border-neutral-800">
          © {new Date().getFullYear()} OCVerse Creator. Todos los derechos reservados. Un proyecto con <span className="text-red-500 animate-pulse">❤</span> para creadores.
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
