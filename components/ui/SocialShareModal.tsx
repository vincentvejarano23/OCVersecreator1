import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

interface SocialShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterName: string;
  appUrl: string; // Base URL of the application
}

interface SocialPlatform {
  name: string;
  icon: JSX.Element;
  shareUrl: (text: string, url: string) => string;
  bgColor: string;
  hoverBgColor: string;
}

const socialPlatforms: SocialPlatform[] = [
  {
    name: 'Twitter',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
      </svg>
    ),
    shareUrl: (text, url) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    bgColor: 'bg-[#1DA1F2]',
    hoverBgColor: 'hover:bg-[#0c85d0]',
  },
  {
    name: 'Facebook',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
      </svg>
    ),
    shareUrl: (text, url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`,
    bgColor: 'bg-[#1877F2]',
    hoverBgColor: 'hover:bg-[#125cb9]',
  },
  {
    name: 'WhatsApp',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zM12.05 3.67c4.52 0 8.21 3.69 8.21 8.21s-3.69 8.21-8.21 8.21h-.01c-1.48 0-2.91-.39-4.16-1.12l-.3-.18-3.07.81.83-3.02-.2-.32c-.82-1.32-1.26-2.83-1.26-4.38 0-4.52 3.69-8.21 8.21-8.21zm2.32 10.93c-.28-.14-1.67-.83-1.93-.92-.26-.1-.45-.14-.64.14-.19.28-.73.92-.89 1.11-.16.19-.32.21-.59.07-.28-.14-1.18-.44-2.24-1.38S5.21 9.49 5.07 9.2c-.14-.28-.01-.43.12-.57.12-.12.26-.32.39-.47.14-.16.19-.28.28-.47.1-.19.04-.35-.02-.49-.07-.14-.64-1.54-.87-2.11-.23-.57-.47-.48-.64-.49h-.01c-.16 0-.34-.04-.51-.04-.17 0-.45.07-.68.35-.23.28-.87.85-.87 2.07s.9 2.4 1.02 2.57c.12.16 1.74 2.66 4.22 3.72.59.25 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.67-.68 1.9-.1.35.23.19.73.19.89.16.89-.16.14-.28.28-.14z"/>
      </svg>
    ),
    shareUrl: (text, url) => `https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + url)}`,
    bgColor: 'bg-[#25D366]',
    hoverBgColor: 'hover:bg-[#1da851]',
  },
];


export const SocialShareModal: React.FC<SocialShareModalProps> = ({ isOpen, onClose, characterName, appUrl }) => {
  
  const shareText = `¡He creado a "${characterName}" en OCVerse Creator! Descubre la herramienta y crea tus propios personajes:`;
  const shareTitle = `¡Echa un vistazo a mi personaje ${characterName} creado con OCVerse Creator!`; // For platforms that use a title

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Compartir en Redes Sociales"
      size="md"
      footerContent={
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          ¡Comparte tu creación con el mundo! Elige una plataforma:
        </p>
        <div className="flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3 justify-center">
          {socialPlatforms.map((platform) => (
            <a
              key={platform.name}
              href={platform.shareUrl(shareText, appUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex-1 flex items-center justify-center px-4 py-3 text-white font-medium rounded-lg shadow-md transition-colors duration-150 ${platform.bgColor} ${platform.hoverBgColor} focus:outline-none focus:ring-2 focus:ring-opacity-75 focus:ring-offset-2 dark:focus:ring-offset-slate-800`}
              aria-label={`Compartir en ${platform.name}`}
            >
              {platform.icon}
              <span className="ml-2">{platform.name}</span>
            </a>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 text-center pt-2">
          Nota: Se abrirá una nueva pestaña para compartir. El enlace llevará a la página principal de OCVerse Creator.
        </p>
      </div>
    </Modal>
  );
};
