
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '../constants';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
// Import data from the new centralized file
import { landingPageCharactersData, landingPageWorldsData, landingPageComicsData, GallerySourceItem } from '../constants/galleryData';


// Feature Card (existing)
const FeatureCard: React.FC<{ icon: JSX.Element; title: string; description: string }> = ({ icon, title, description }) => (
  <Card darkMode className="p-6 text-center transition-all duration-300 ease-in-out hover:shadow-indigo-500/30 hover:-translate-y-1 bg-neutral-800 hover:bg-neutral-700/80 border border-neutral-700 hover:border-indigo-600">
    <div className="flex justify-center items-center mb-4 text-indigo-400">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-neutral-100 mb-2">{title}</h3>
    <p className="text-sm text-neutral-400 leading-relaxed">{description}</p>
  </Card>
);


// --- START OF CONTINUOUS LOOP CAROUSEL COMPONENTS & DATA ---

// Use GallerySourceItem directly or ensure CarouselItemData matches it.
// For simplicity, let's assume GallerySourceItem is suitable.
// If specific mapping is needed, it can be done here.

// --- Card Components for ContinuousLoopCarousel ---
const CharacterSpotlightCard: React.FC<{ item: GallerySourceItem }> = ({ item }) => (
  <div className="relative aspect-[3/4] bg-neutral-800 rounded-lg overflow-hidden shadow-lg transition-all duration-300 ease-in-out border-2 border-transparent group hover:border-indigo-600 hover:shadow-indigo-500/30">
    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col justify-end p-4">
      <h4 className="font-bold text-lg text-indigo-300 truncate">{item.title}</h4>
      <p className="text-xs text-neutral-300">Por: {item.author}</p>
      <p className="text-xs text-neutral-400 mt-1 line-clamp-2 group-hover:line-clamp-3 transition-all">{item.description}</p>
    </div>
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      <h5 className="text-xl font-bold text-indigo-300 mb-1">{item.title}</h5>
      <p className="text-sm text-neutral-300 mb-1">Por: {item.author}</p>
      <p className="text-xs text-neutral-300 text-center line-clamp-3 mb-3">{item.description}</p>
      <Button variant="ghost" size="sm" className="!text-indigo-400 hover:!bg-indigo-500/20">Ver más</Button>
    </div>
  </div>
);

const WorldSpotlightCard: React.FC<{ item: GallerySourceItem }> = ({ item }) => (
  <div className="relative aspect-video bg-neutral-800 rounded-lg overflow-hidden shadow-lg transition-all duration-300 ease-in-out border-2 border-transparent group hover:border-teal-500 hover:shadow-teal-500/30">
    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col justify-end p-4">
      <h4 className="font-bold text-lg text-teal-300 truncate">{item.title}</h4>
      <p className="text-xs text-neutral-300">De: {item.author}</p>
      <p className="text-xs text-neutral-400 mt-1 line-clamp-2 group-hover:line-clamp-3 transition-all">{item.description}</p>
    </div>
  </div>
);

const ComicSpotlightCard: React.FC<{ item: GallerySourceItem }> = ({ item }) => (
  <div className="relative aspect-[2/3] bg-neutral-800 rounded-lg overflow-hidden shadow-lg transition-all duration-300 ease-in-out border-2 border-transparent group hover:border-pink-500 hover:shadow-pink-500/30">
    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col justify-end p-3">
      <h4 className="font-bold text-md text-pink-300 truncate">{item.title}</h4>
      <p className="text-xs text-neutral-300">Por: {item.author}</p>
      <p className="text-xs text-neutral-400 mt-1 line-clamp-1 group-hover:line-clamp-2 transition-all">{item.description}</p>
    </div>
  </div>
);

interface ContinuousLoopCarouselProps {
  title: string;
  items: GallerySourceItem[]; // Changed from CarouselItemData
  CardComponent: React.FC<{ item: GallerySourceItem }>; // Changed from CarouselItemData
  itemWidth?: number; 
  itemHeight?: number; 
  animationDuration?: number; 
}

const ContinuousLoopCarousel: React.FC<ContinuousLoopCarouselProps> = ({
  title,
  items,
  CardComponent,
  itemWidth = 280, // Default width
  itemHeight, // Height will be determined by aspect ratio of card, or can be passed
  animationDuration = 40, // Default seconds for one full loop
}) => {
  const duplicatedItems = [...items, ...items]; // Duplicate for seamless loop

  const carouselTrackStyle: React.CSSProperties = {
    display: 'flex',
    width: `${duplicatedItems.length * (itemWidth + 16)}px`, // +16 for gap
    animation: `scrollEffect ${animationDuration * (duplicatedItems.length / items.length)}s linear infinite`,
    ['--scroll-distance' as any]: `-${items.length * (itemWidth + 16)}px`, // Dynamic property for keyframes
  };

  const carouselContainerStyle: React.CSSProperties = itemHeight ? { height: `${itemHeight}px` } : {};


  return (
    <div className="mb-16 group/carousel" onMouseEnter={(e) => ((e.currentTarget.querySelector('.carousel-track') as HTMLElement) || {}).style.animationPlayState = 'paused'} onMouseLeave={(e) => ((e.currentTarget.querySelector('.carousel-track') as HTMLElement) || {}).style.animationPlayState = 'running'}>
      <h3 className="text-2xl md:text-3xl font-bold mb-8 text-indigo-400 text-center">{title}</h3>
      <div className="overflow-hidden" style={carouselContainerStyle}>
        <div className="carousel-track" style={carouselTrackStyle}>
          {duplicatedItems.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="flex-shrink-0 mx-2" // mx-2 for gap
              style={{ width: `${itemWidth}px` }}
            >
              <CardComponent item={item} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


// Testimonial Carousel (existing)
interface Testimonial {
  id: number;
  name: string;
  username: string;
  imageUrl: string;
  comment: string;
}

const testimonialsData: Testimonial[] = [
  { id: 1, name: "Anya Sharma", username: "@AnyaCreates", imageUrl: "https://i.pravatar.cc/150?img=1", comment: "OCVerse es mi herramienta número uno para dar vida a mis personajes. ¡La profundidad que puedo alcanzar es increíble!" },
  { id: 2, name: "Ben Carter", username: "@BenDrawsWorlds", imageUrl: "https://i.pravatar.cc/150?img=2", comment: "La interfaz es súper intuitiva y me permite enfocarme en la creatividad. Mis universos nunca han sido tan detallados." },
  { id: 3, name: "Chloe Davis", username: "@ChloeWritesEpics", imageUrl: "https://i.pravatar.cc/150?img=3", comment: "Como escritora, tener un lugar centralizado para mis personajes y sus historias es invaluable. ¡Me encanta!" },
  { id: 4, name: "Daniel Rodriguez", username: "@DanTheDM", imageUrl: "https://i.pravatar.cc/150?img=4", comment: "Perfecto para mis campañas de D&D. Puedo crear NPCs complejos en minutos y tener fichas visuales al instante." },
  { id: 5, name: "Eva Wilson", username: "@EvaIllustrates", imageUrl: "https://i.pravatar.cc/150?img=5", comment: "Me ayuda a mantenerme organizada y a desarrollar mis OCs con más coherencia. La galería es una gran inspiración." },
  { id: 6, name: "Frank Miller Jr.", username: "@ComicFrank", imageUrl: "https://i.pravatar.cc/150?img=6", comment: "Desde que uso OCVerse, mi proceso de creación de cómics es mucho más fluido. ¡Es un game-changer!" },
  { id: 7, name: "Grace Lee", username: "@GracefulDesigns", imageUrl: "https://i.pravatar.cc/150?img=7", comment: "La estética de las fichas es hermosa y la personalización es genial. Ideal para artistas conceptuales." },
];

const TestimonialCarouselCard: React.FC<{ testimonial: Testimonial }> = ({ testimonial }) => (
  <div className="bg-white dark:bg-neutral-800 p-6 rounded-lg shadow-lg w-full h-full flex flex-col">
    <div className="flex items-center mb-4">
      <img src={testimonial.imageUrl} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover mr-4 border-2 border-indigo-500" />
      <div>
        <h4 className="font-semibold text-indigo-600 dark:text-indigo-400">{testimonial.name}</h4>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{testimonial.username}</p>
      </div>
    </div>
    <p className="text-sm text-neutral-700 dark:text-neutral-300 italic leading-relaxed flex-grow">"{testimonial.comment}"</p>
  </div>
);


export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);
  const testimonialTrackRef = useRef<HTMLDivElement>(null);
  const testimonialCardWidth = 320; 

  const features = [
    { icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>), title: "Crea Personajes Complejos", description: "Define atributos físicos, psicológicos, sociales, habilidades, creencias y narrativas detalladas." },
    { icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h10a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.732 4.232l1.263 1.263m5.996 0l1.263-1.263M12 21V9.25m0 0A4.5 4.5 0 0012 4.5v0A4.5 4.5 0 0012 9.25m0 0h6.87M12 9.25H5.13M4.5 16.5A2.25 2.25 0 006.75 18.75h10.5A2.25 2.25 0 0019.5 16.5m-15 0A2.25 2.25 0 016.75 14.25h10.5A2.25 2.25 0 0119.5 16.5m-15 0H2.25m19.5 0H21.75" /></svg>), title: "Diseña Mundos Únicos", description: "Establece tecnologías, religiones, culturas, geografías y conflictos para tus universos narrativos." },
    { icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>), title: "Explora y Conecta", description: "Navega por creaciones de la comunidad, guarda tus personajes y construye universos interconectados." },
    { icon: (<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>), title: "Genera Fichas Profesionales", description: "Visualiza y descarga fichas de personaje detalladas y estéticamente pulidas, listas para compartir o usar." },
  ];

  // Testimonial Carousel Logic (existing)
  useEffect(() => {
    if (isTestimonialPaused || !testimonialTrackRef.current) return;
    const interval = setInterval(() => {
      setCurrentTestimonialIndex((prevIndex) => (prevIndex + 1) % testimonialsData.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isTestimonialPaused, testimonialsData.length]);

  useEffect(() => {
    if (testimonialTrackRef.current) {
      const scrollAmount = currentTestimonialIndex * testimonialCardWidth;
      testimonialTrackRef.current.style.transform = `translateX(-${scrollAmount}px)`;
    }
  }, [currentTestimonialIndex, testimonialCardWidth]);

  const nextTestimonial = () => setCurrentTestimonialIndex((prevIndex) => (prevIndex + 1) % testimonialsData.length);
  const prevTestimonial = () => setCurrentTestimonialIndex((prevIndex) => (prevIndex - 1 + testimonialsData.length) % testimonialsData.length);
  const loopedTestimonials = [...testimonialsData, ...testimonialsData, ...testimonialsData];


  return (
    <div className="bg-neutral-950 text-neutral-200 min-h-screen">
      <style>
        {`
          @keyframes scrollEffect {
            0% { transform: translateX(0); }
            100% { transform: translateX(var(--scroll-distance)); }
          }
          .carousel-track {
            /* animation will be set inline by ContinuousLoopCarousel component */
          }
          .testimonial-fade-container { position: relative; }
          .testimonial-fade-container::before, .testimonial-fade-container::after {
            content: ""; position: absolute; top: 0; bottom: 0; width: 80px; z-index: 2; pointer-events: none;
          }
          .testimonial-fade-container::before { left: 0; background: linear-gradient(to right, #0a0a0a, transparent); }
          .testimonial-fade-container::after { right: 0; background: linear-gradient(to left, #0a0a0a, transparent); }
          .testimonial-track-wrapper { width: 100%; overflow: hidden; }
        `}
      </style>
      
      {/* Hero Section (existing) */}
      <section
        className="relative py-20 md:py-32 min-h-[80vh] flex items-center justify-center text-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('https://i.pinimg.com/736x/b7/db/42/b7db4281ab5a25b339fd13a187a3ea87.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
        <div className="container mx-auto px-6 z-10">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6">
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Crea Mundos.</span>
            <span className="block">Forja Personajes.</span>
            <span className="block">Comparte Universos.</span>
          </h1>
          <p className="text-lg md:text-xl text-neutral-300 max-w-2xl mx-auto mb-10">Plataforma de creación para artistas, escritores y soñadores del multiverso. Da vida a tus ideas más audaces.</p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Button variant="primary" size="lg" onClick={() => navigate(PATHS.WORLD_SELECTION)} className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 !text-white shadow-xl transform hover:scale-105 w-full sm:w-auto" aria-label="Comenzar creación de personaje">Comenzar Creación</Button>
            <Button variant="secondary" size="lg" onClick={() => navigate(PATHS.GALLERY)} className="border-indigo-500 text-indigo-400 hover:bg-indigo-500/10 w-full sm:w-auto" aria-label="Explorar galería de personajes">Explorar Galería</Button>
          </div>
        </div>
      </section>

      {/* What is OCVerseCreator Section (existing) */}
      <section className="py-16 md:py-24 bg-neutral-900">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-indigo-400">¿Qué es OCVerseCreator?</h2>
              <p className="text-lg text-neutral-300 leading-relaxed mb-6">OCVerseCreator es una plataforma diseñada para dar rienda suelta a tu imaginación. Aquí puedes construir desde cero personajes originales (OCs) con una profundidad asombrosa y diseñar los mundos en los que habitan, definiendo cada detalle de su existencia y entorno.</p>
              <p className="text-lg text-neutral-300 leading-relaxed">Ideal para artistas visuales, escritores, jugadores de rol y cualquier creativo que busque una herramienta profesional y organizada para gestionar sus creaciones narrativas y visuales.</p>
            </div>
            <div>
              <div className="aspect-video bg-neutral-800 rounded-xl shadow-2xl flex items-center justify-center p-0 border border-indigo-700/50 overflow-hidden"><img src="https://i.pinimg.com/736x/a4/f9/e0/a4f9e08d569f90cd3bc75200bdc84dba.jpg" alt="Ilustración OCVerse Creator" className="w-full h-full object-cover"/></div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features Section (existing) */}
      <section className="py-16 md:py-24 bg-neutral-950">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-indigo-400">Herramientas para tu Imaginación</h2>
          <p className="text-lg text-neutral-300 max-w-2xl mx-auto mb-12">Todo lo que necesitas para dar forma a tus personajes y los universos que habitan.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">{features.map((feature, index) => (<FeatureCard key={index} icon={feature.icon} title={feature.title} description={feature.description} />))}</div>
        </div>
      </section>

      {/* === Artist Spotlights Section (Using ContinuousLoopCarousel) === */}
      <section className="py-16 md:py-24 bg-neutral-900">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
             <h2 className="text-3xl md:text-4xl font-bold mb-4 text-indigo-400">Obras Destacadas de la Comunidad</h2>
             <p className="text-lg text-neutral-300 max-w-xl mx-auto">Inspírate con las creaciones de otros artistas y escritores.</p>
          </div>
          
          <ContinuousLoopCarousel title="Personajes Fascinantes" items={landingPageCharactersData} CardComponent={CharacterSpotlightCard} itemWidth={260} animationDuration={50}/>
          <ContinuousLoopCarousel title="Mundos Asombrosos" items={landingPageWorldsData} CardComponent={WorldSpotlightCard} itemWidth={380} animationDuration={60}/>
          <ContinuousLoopCarousel title="Cómics Épicos" items={landingPageComicsData} CardComponent={ComicSpotlightCard} itemWidth={240} animationDuration={45}/>

          <div className="mt-16 text-center">
            <Button variant="secondary" size="lg" onClick={() => navigate(PATHS.GALLERY)} className="border-indigo-500 text-indigo-400 hover:bg-indigo-500/10" aria-label="Ver toda la galería">Ver Toda la Galería &rarr;</Button>
          </div>
        </div>
      </section>
      {/* === END OF Artist Spotlights Section === */}

      {/* Testimonials Section (existing) */}
      <section className="py-16 md:py-24 bg-neutral-950" onMouseEnter={() => setIsTestimonialPaused(true)} onMouseLeave={() => setIsTestimonialPaused(false)}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-indigo-400">Voces de la Comunidad</h2>
          <div className="testimonial-fade-container">
            <div className="testimonial-track-wrapper">
              <div ref={testimonialTrackRef} className="flex transition-transform duration-700 ease-in-out py-4">
                {loopedTestimonials.map((testimonial, index) => (
                  <div key={`${testimonial.id}-${index}`} className="flex-shrink-0 px-3" style={{ width: `${testimonialCardWidth}px` }}><TestimonialCarouselCard testimonial={testimonial} /></div>
                ))}
              </div>
            </div>
            <Button isIconOnly variant="secondary" onClick={prevTestimonial} className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-10 !p-2 rounded-full bg-neutral-700/50 hover:bg-neutral-600/70 text-white" aria-label="Testimonio anterior"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg></Button>
            <Button isIconOnly variant="secondary" onClick={nextTestimonial} className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-10 !p-2 rounded-full bg-neutral-700/50 hover:bg-neutral-600/70 text-white" aria-label="Siguiente testimonio"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg></Button>
          </div>
        </div>
      </section>

      {/* Final CTA Section (existing) */}
      <section className="py-20 md:py-32 text-center bg-gradient-to-tr from-indigo-900/70 via-neutral-950 to-neutral-950">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 text-neutral-100">¿Listo para Dar Vida a tus Ideas?</h2>
          <p className="text-lg md:text-xl text-neutral-300 max-w-xl mx-auto mb-10">Únete a la comunidad OCVerse y comienza a construir los universos que siempre has soñado.</p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Button variant="primary" size="lg" onClick={() => navigate(PATHS.WORLD_SELECTION)} className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 !text-white shadow-xl transform hover:scale-105 w-full sm:w-auto" aria-label="Comenzar ahora">Comenzar Ahora</Button>
            <Button variant="secondary" size="lg" onClick={() => navigate(PATHS.GALLERY)} className="border-indigo-500 text-indigo-400 hover:bg-indigo-500/10 w-full sm:w-auto" aria-label="Ver la galería">Ver la Galería</Button>
          </div>
        </div>
      </section>
    </div>
  );
};
