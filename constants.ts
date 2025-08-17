
import { FormStep, NarrativeData, CharacterBaseAttributes, PsychologicalTraitsData, SocialTraitsData, World } from './types';
import { landingPageWorldsData } from './constants/galleryData'; // Importar datos de mundos de la galería

export const PATHS = {
  HOME: '/', // Now points to the new LandingPage
  CREATOR: '/creator', 
  GALLERY: '/gallery',
  SHARE: '/share',
  MY_CHARACTERS: '/my-characters',
  CHARACTER_PROFILE: '/character', 
  PROFILE: '/profile',
  WORLD_SELECTION: '/select-world', // World selection has its own dedicated path now
  WORLD_CREATOR: '/worlds/new',
  WORLD_PROFILE: '/world', 
  COMIC_PROFILE: '/comic', // Added new path for comic profiles
};

export const FORM_STEP_TITLES: { [key in FormStep]: string } = {
  [FormStep.Identity]: 'Identidad Básica',
  [FormStep.BaseAttributes]: 'Atributos y Físico',
  [FormStep.Skills]: 'Habilidades',
  [FormStep.PsychologicalTraits]: 'Mente y Psicología',
  [FormStep.SocialTraits]: 'Rasgos Sociales',
  [FormStep.BeliefsPriorities]: 'Creencias y Prioridades',
  [FormStep.Narrative]: 'Historia Narrativa',
  [FormStep.OptionalFeatures]: 'Habilidades Avanzadas y Detalles Personales',
  [FormStep.Aesthetics]: 'Estética del Personaje',
  [FormStep.Review]: 'Revisión y Descarga',        
};

export const MAX_STEPS = 10; 

export const POWER_CATEGORIES: string[] = [
  "Físicos", "Mentales", "Elementales", "Espaciales y Dimensionales", "Tecnológicos", "Místicos", "Sociales", "Defensivos", "Otros"
];

export const SKILL_NAMES: Record<string, string> = {
  perception: 'Percepción',
  persuasion: 'Persuasión',
  technology: 'Tecnología',
  cooking: 'Cocina',
  combatMelee: 'Combate Cuerpo a Cuerpo',
  combatRanged: 'Combate a Distancia',
  magicUse: 'Uso de Magia',
  stealth: 'Sigilo',
  survival: 'Supervivencia',
  medicine: 'Medicina',
  athletics: 'Atletismo',
  acrobatics: 'Acrobacias',
  investigation: 'Investigación',
  intimidation: 'Intimidación',
  performance: 'Actuación',
  history: 'Historia',
  animalHandling: 'Trato con Animales',
  insight: 'Perspicacia',
};

export const PSYCHOLOGICAL_TRAIT_CHECKBOXES: Record<string, string> = {
  isAmbitious: 'Ambicioso/a',
  isPerfectionist: 'Perfeccionista',
  isJealous: 'Celoso/a',
  isCreative: 'Creativo/a',
  isDisciplined: 'Disciplinado/a',
  isGrumpy: 'Gruñón/ona',
  isOptimistic: 'Optimista',
  isPessimistic: 'Pesimista',
  isCurious: 'Curioso/a',
  isCautious: 'Cauteloso/a',
};

export const SOCIAL_TRAIT_CHECKBOXES: Record<string, string> = {
  isFlirtatious: 'Coqueto/a',
  isForgiving: 'Compasivo/a / Perdona Fácilmente',
  isTerrifying: 'Aterrador/a',
  isReliable: 'Confiable',
  isManipulative: 'Manipulador/a',
  isGossipy: 'Chismoso/a',
  isLoyal: 'Leal',
  isSecretive: 'Reservado/a',
  isJudgmental: 'Prejuzgador/a',
  isSupportive: 'Solidario/a / De Apoyo',
};

export const BELIEF_NAMES: Record<string, string> = {
  higherPower: 'Cree en un Poder Superior',
  luck: 'Cree en la Suerte',
  magicExists: 'Cree que la Magia Existe',
  goodAndEvilAreAbsolutes: 'Cree en el Bien y Mal Absolutos',
  scienceOverFaith: 'Prioriza la Ciencia sobre la Fe',
  fateIsPredetermined: 'Cree que el Destino está Predeterminado',
  afterlifeExists: 'Cree en una Vida Después de la Muerte',
  allLifeIsSacred: 'Considera Sagrada Toda Vida',
};

export const PRIORITY_NAMES: Record<string, string> = {
  family: 'Familia',
  friends: 'Amigos',
  justice: 'Justicia',
  health: 'Salud',
  opinionsOfOthers: 'Opiniones de Otros',
  power: 'Poder',
  knowledge: 'Conocimiento',
  wealth: 'Riqueza',
  love: 'Amor Romántico',
  freedom: 'Libertad Personal',
  community: 'Comunidad',
  selfImprovement: 'Automejora',
};

export const BIPOLAR_SLIDER_LABELS: Record<string, { min: string; max: string }> = {
  braveCowardly: { min: 'Valiente', max: 'Cobarde' },
  reflectiveImpulsive: { min: 'Reflexivo/a', max: 'Impulsivo/a' },
  pacifistViolent: { min: 'Pacifista', max: 'Violento/a' },
  idealistPragmatic: { min: 'Idealista', max: 'Pragmático/a' },
  honestDeceptive: { min: 'Honesto/a', max: 'Engañoso/a' },
  leaderFollower: { min: 'Líder', max: 'Seguidor/a' },
  politeRude: { min: 'Educado/a', max: 'Rudo/a' },
  introvertExtrovert: { min: 'Introvertido/a', max: 'Extrovertido/a' },
};

export const NARRATIVE_SECTION_TITLES_ES: Record<keyof NarrativeData, string> = {
  personality: 'Personalidad Detallada',
  backstory: 'Trasfondo / Historia del Personaje',
  motivations: 'Motivaciones',
  goalsShortTerm: 'Objetivos a Corto Plazo',
  goalsLongTerm: 'Objetivos a Largo Plazo',
  internalConflicts: 'Conflictos Internos',
  externalConflicts: 'Conflictos Externos',
  importantRelationships: 'Relaciones Importantes',
  equipmentSpecialArtifacts: 'Equipo / Artefactos Especiales',
  healthStatus: 'Estado de Salud General',
  phobiasFears: 'Fobias o Miedos',
  scarsDistinctiveMarks: 'Cicatrices o Marcas Distintivas',
};

export const RANDOM_DEFAULTS = {
  FIRST_NAMES: ["Elara", "Rhys", "Seraphina", "Kael", "Lyra", "Orion", "Astrid", "Jasper", "Mira", "Finn"],
  LAST_NAMES: ["Moonwhisper", "Stormblade", "Sunstrider", "Ironhand", "Shadowwalker", "Starfall", "Swiftarrow", "Stonefist", "Wintergale", "Fireheart"],
  RACES: ["Humano", "Elfo", "Enano", "Orco", "Mediano", "Dracónido", "Tiefling", "Aasimar", "Gnomo", "Eladrin"],
  CLASSES: ["Guerrero", "Mago", "Pícaro", "Clérigo", "Paladín", "Bardo", "Druida", "Explorador", "Hechicero", "Monje"],
  ALIGNMENTS: ["Legal Bueno", "Neutral Bueno", "Caótico Bueno", "Legal Neutral", "Neutral Verdadero", "Caótico Neutral", "Legal Maligno", "Neutral Maligno", "Caótico Maligno"],
  LOREM_IPSUM_PARAGRAPH: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
};

export const BASE_ATTRIBUTE_NAMES_ES: Record<keyof Omit<CharacterBaseAttributes, 'height' | 'weight' | 'energy' | 'beauty' | 'style' | 'hygiene'>, string> = {
  strength: 'Fuerza',
  dexterity: 'Destreza',
  constitution: 'Constitución',
  intelligence: 'Inteligencia',
  wisdom: 'Sabiduría',
  charisma: 'Carisma (RPG)',
};

export const BASE_ATTRIBUTE_SLIDER_NAMES_ES: Record<keyof Pick<CharacterBaseAttributes, 'energy' | 'beauty' | 'style' | 'hygiene'>, string> = {
  energy: 'Energía / Vitalidad',
  beauty: 'Belleza / Atractivo Físico',
  style: 'Estilo / Presencia',
  hygiene: 'Higiene / Cuidado Personal',
};

export const PSYCHological_TRAIT_SLIDER_NAMES_ES: Record<keyof Pick<PsychologicalTraitsData, 'happiness'|'anxiety'|'patience'|'passion'|'humor'>, string> = {
  happiness: 'Felicidad',
  anxiety: 'Ansiedad',
  patience: 'Paciencia',
  passion: 'Pasión',
  humor: 'Humor',
};

export const SOCIAL_TRAIT_SLIDER_NAMES_ES: Record<keyof Pick<SocialTraitsData, 'socialCharisma'|'empathy'|'generosity'|'aggression'|'libido'>, string> = {
  socialCharisma: 'Carisma Social',
  empathy: 'Empatía',
  generosity: 'Generosidad',
  aggression: 'Agresión',
  libido: 'Libido',
};

export type CalibrationCategory = 'baseAttributes' | 'psychologicalTraits' | 'socialTraits';

export interface CalibrationQuestion {
  id: keyof CharacterBaseAttributes | keyof PsychologicalTraitsData | keyof SocialTraitsData | string;
  text: string;
  type: 'textarea' | 'select';
  options?: string[];
  category: CalibrationCategory;
  targets?: (keyof CharacterBaseAttributes | keyof PsychologicalTraitsData | keyof SocialTraitsData)[];
}

export const CALIBRATION_QUESTIONS_CONFIG: Record<CalibrationCategory, CalibrationQuestion[]> = {
  baseAttributes: [
    { id: 'strength_desc', category: 'baseAttributes', text: "¿Cuán fuerte es tu personaje físicamente? Describe ejemplos de lo que puede levantar, romper o su rendimiento en combate cuerpo a cuerpo.", type: 'textarea', targets: ['strength', 'constitution'] },
    { id: 'strength_comp', category: 'baseAttributes', text: "En comparación con un humano promedio, ¿la fuerza de tu personaje es: mucho más débil, similar, notablemente más fuerte, o de nivel hercúleo/superhumano?", type: 'select', options: ['Mucho más débil', 'Similar', 'Notablemnte más fuerte', 'Hercúlea/Superhumana'], targets: ['strength'] },
    { id: 'dexterity_desc', category: 'baseAttributes', text: "¿Es tu personaje ágil, coordinado y rápido, o más bien torpe? Describe su destreza en movimiento, sigilo o manejo de objetos delicados.", type: 'textarea', targets: ['dexterity', 'style'] },
    { id: 'dexterity_comp', category: 'baseAttributes', text: "En agilidad y reflejos, ¿tu personaje es: torpe, promedio, ágil como un atleta, o increíblemente rápido y evasivo?", type: 'select', options: ['Torpe', 'Promedio', 'Ágil como un atleta', 'Increíblemente rápido y evasivo'], targets: ['dexterity'] },
    { id: 'constitution_desc', category: 'baseAttributes', text: "¿Qué tan resistente es tu personaje? ¿Se enferma fácilmente, se cansa rápido, o puede soportar mucho castigo físico y seguir adelante?", type: 'textarea', targets: ['constitution', 'energy'] },
    { id: 'intelligence_desc', category: 'baseAttributes', text: "Describe la capacidad intelectual de tu personaje. ¿Es astuto, aprende rápido, bueno resolviendo problemas, o más bien simple o despistado?", type: 'textarea', targets: ['intelligence', 'wisdom'] },
    { id: 'wisdom_desc', category: 'baseAttributes', text: "¿Es tu personaje perspicaz, intuitivo y sabio, con buen juicio y sentido común? ¿O es ingenuo o toma malas decisiones a menudo?", type: 'textarea', targets: ['wisdom', 'intelligence'] },
    { id: 'charisma_desc', category: 'baseAttributes', text: "Describe el carisma general de tu personaje. ¿Es encantador, persuasivo, intimidador, o le cuesta conectar con otros?", type: 'textarea', targets: ['charisma'] },
    { id: 'energy_desc', category: 'baseAttributes', text: "Generalmente, ¿tu personaje tiene mucha energía y vitalidad para actividades diarias, o tiende a ser más pasivo y de baja energía?", type: 'textarea', targets: ['energy', 'constitution'] },
    { id: 'beauty_desc', category: 'baseAttributes', text: "En términos de atractivo físico según los estándares de su entorno, ¿cómo describirías a tu personaje? (normal, atractivo/a, deslumbrante, etc.)", type: 'textarea', targets: ['beauty'] },
    { id: 'style_desc', category: 'baseAttributes', text: "¿Tu personaje tiene un sentido distintivo del estilo o una presencia notable? ¿Cómo se presenta al mundo?", type: 'textarea', targets: ['style'] },
    { id: 'hygiene_desc', category: 'baseAttributes', text: "¿Qué tan meticuloso es tu personaje con su higiene y cuidado personal?", type: 'textarea', targets: ['hygiene'] },
  ],
  psychologicalTraits: [
  ],
  socialTraits: [
  ],
};

export const LOCAL_STORAGE_SAVED_CHARACTERS_KEY = "ocVerseSavedCharacters";
export const LOCAL_STORAGE_USER_PROFILE_KEY = "ocVerseUserProfile";
export const LOCAL_STORAGE_USER_WORLDS_KEY = "ocVerseUserWorlds";

// --- Theme Colors ---
export const DEFAULT_THEME_COLOR = '#4f46e5'; // Indigo
export const FALLBACK_THEME_COLOR = DEFAULT_THEME_COLOR;

export const CLASS_THEME_COLORS: Record<string, string> = {
  Guerrero: '#b91c1c',      
  Mago: '#7e22ce',          
  Hechicero: '#a21caf',     
  Brujo: '#581c87',         
  Pícaro: '#4b5563',        
  Explorador: '#15803d',    
  Druida: '#047857',        
  Clérigo: '#f59e0b',       
  Paladín: '#ca8a04',       
  Bardo: '#2563eb',         
  Monje: '#ea580c',         
  Artífice: '#78350f',      
  Bárbaro: '#7f1d1d',       
  Soldado: '#374151',       
  Ingeniero: '#065f46',     
  Médico: '#047857',        
  Hacker: '#10b981',        
  Piloto: '#0ea5e9',        
  Psíquico: '#8b5cf6',      
  Contrabandista: '#64748b',
  Diplomático: '#d946ef',  
  Vampiro: '#4a044e',       
  HombreLobo: '#713f12',    
  Ninja: '#1f2937',         
  Espía: '#334155',         
};


// --- World Creation Options ---
export const UNIVERSE_TYPES = ["Fantasía Clásica", "Fantasía Oscura", "Alta Fantasía con Elementos Steampunk", "Ciencia Ficción Hard", "Space Opera", "Cyberpunk", "Steampunk", "Post-apocalíptico", "Realista Contemporáneo", "Histórico", "Sobrenatural Moderno", "Urbano Fantástico", "Otro"];
export const TECHNOLOGY_LEVELS = ["Prehistórico", "Antiguo (Bronce/Hierro)", "Medieval", "Renacentista", "Industrial Temprano", "Tecnología de Vapor y Cristales Flotantes", "Moderno (Siglo XX)", "Contemporáneo (Siglo XXI)", "Futurista Cercano", "Futurista Avanzado (Viajes Interestelares)", "Tecnología Mágica/Arcanotecnología", "Otro"];
export const MAGIC_LEVELS = ["Nula / Inexistente", "Sutil / Rara", "Baja / Oculta", "Media / Común pero controlada", "Alta / Extrema y peligrosa", "Alta y Esencial para la Supervivencia", "Desbordada / Caótica", "Otro"];
export const GOVERNMENT_SYSTEMS = ["Monarquía Absoluta", "Monarquía Constitucional", "Imperio", "República", "Democracia Directa", "Federación", "Confederación", "Teocracia", "Oligarquía", "Consejo de Gremios y Casas Nobles", "Anarquía", "Tribal / Clanes", "Feudalismo", "Corporatocracia", "Magocracia", "Otro"];

// --- Predefined Worlds ---
const initialPredefinedWorlds: World[] = [
  {
    id: 'world-predefined-tierra',
    name: 'La Tierra',
    universeType: 'Realista Contemporáneo',
    technologyLevel: 'Contemporáneo (Siglo XXI)',
    magicLevel: 'Nula / Inexistente',
    continentsRegions: ["Asia", "África", "América del Norte", "América del Sur", "Antártida", "Europa", "Oceanía"],
    predominantClimates: "Variado globalmente (tropical, templado, polar, desértico, etc.)",
    dominantRaces: ["Humanos"],
    languagesSpoken: ["Múltiples idiomas globales (Inglés, Español, Chino Mandarín, etc.)"],
    governmentSystem: "Varios (Democracias, Repúblicas, Monarquías Constitucionales, Dictaduras, etc.)",
    predominantReligions: "Cristianismo, Islam, Hinduismo, Budismo, Judaísmo, Religiones Tradicionales, Secularismo/Ateísmo",
    activeFactions: ["Naciones-estado, corporaciones multinacionales, ONGs, organizaciones criminales, movimientos sociales"],
    keyHistoricalConflicts: "Guerras Mundiales, Guerra Fría, conflictos regionales, luchas por independencia, avances tecnológicos y sus consecuencias.",
    originStory: "La Tierra es el tercer planeta desde el Sol y el único objeto astronómico conocido por albergar vida. Según la datación radiométrica y otras fuentes de evidencia, la Tierra se formó hace más de 4.5 mil millones de años. La gravedad de la Tierra interactúa con otros objetos en el espacio, especialmente el Sol y la Luna, que es el único satélite natural permanente de la Tierra. La historia humana se caracteriza por el desarrollo de civilizaciones, imperios, conflictos y una creciente interconexión global.",
    planetIllustrationUrl: 'https://i.pinimg.com/736x/c5/f5/9d/c5f59d9ea0f29aa05cb6ed8e154d425b.jpg', 
    mapImageUrl: 'https://i.pinimg.com/736x/f0/ea/3c/f0ea3c586eb90200930a7322dc20a8c6.jpg', 
    landscapeImageUrls: [
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2070&auto=format&fit=crop', // Tropical beach
        'https://images.unsplash.com/photo-1477346611705-65d1883cee1e?q=80&w=2070&auto=format&fit=crop', // Mountains
        'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071&auto=format&fit=crop', // Forest
        'https://i.pinimg.com/736x/b7/fd/c7/b7fdc7dbbe45fc46c945c3956540e96d.jpg' // Cityscape / Desert (as per user update)
    ],
    gravity: "1g (Estándar Terrestre)",
    atmosphericComposition: "Nitrógeno (78%), Oxígeno (21%), Argón (0.9%), otros",
    numberOfMoons: 1,
    keyNationsOrPowers: ["Estados Unidos de América", "República Popular China", "Unión Europea", "Federación Rusa", "India"],
    isPublic: true,
    isPredefined: true,
    ownerUserId: 'system',
    profileTheme: 'light',
    profileTitleColor: '#3b82f6', // Indigo
  },
  {
    id: 'world-predefined-aethelgard',
    name: 'Aethelgard, El Reino Flotante',
    universeType: 'Alta Fantasía con Elementos Steampunk',
    technologyLevel: 'Tecnología de Vapor y Cristales Flotantes',
    magicLevel: 'Alta y Esencial para la Supervivencia',
    continentsRegions: ["Aerilon (La Ciudadela Celestial)", "Sylvandell (El Bosque Suspendido)", "Las Profundidades de Cristal (Cavernas subterráneas flotantes)", "El Mar de Nubes Eternas"],
    predominantClimates: "Templado en las islas superiores, húmedo y brumoso en las inferiores. Constantes vientos y tormentas de éter.",
    dominantRaces: ["Aerios (Humanoides alados, maestros del viento)", "Gnomos de las Nubes (Ingenieros de artefactos de vapor)", "Sylvans (Seres feéricos del bosque, protectores de la naturaleza flotante)", "Constructos de Cristal (Antiguos guardianes de las profundidades)"],
    languagesSpoken: ["Aerio Común (Lengua franca de las islas)", "Silbaviento (Lenguaje tonal de los Aerios)", "Tecno-Canto (Jerga de los Gnomos)"],
    governmentSystem: "Consejo de Gremios y Casas Nobles (Una oligarquía meritocrática con tensiones)",
    predominantReligions: "Culto a los Vientos Primordiales (Adoración de las fuerzas naturales que sostienen las islas), La Senda del Mecanismo Perfecto (Filosofía gnoma centrada en la invención y el orden)",
    activeFactions: ["La Liga de Comerciantes del Viento (Poderoso gremio mercantil)", "Los Custodios del Éter (Orden mística que protege las fuentes de flotación)", "Los Desarraigados (Grupos marginales que viven en las peligrosas zonas inferiores)"],
    keyHistoricalConflicts: "El Gran Cataclismo (Evento que elevó las tierras al cielo), Las Guerras de los Cristales (Conflictos por el control de los cristales de flotación), La Revuelta de los Motores (Levantamiento de constructos inteligentes)",
    originStory: "Hace eones, Aethelgard era un continente como cualquier otro, hasta que el Gran Cataclismo desgarró la tierra y la elevó a los cielos mediante el poder de inmensos cristales de éter. Ahora, sus habitantes viven en islas flotantes, dependientes de la magia de los vientos y la ingeniosa tecnología de vapor para sobrevivir y navegar el traicionero Mar de Nubes. Las antiguas civilizaciones dejaron atrás maravillas y peligros, y la lucha por los escasos recursos y el control de los cristales de flotación define la política y la vida diaria. Susurros hablan de un 'Núcleo del Mundo' oculto en las profundidades, la fuente de toda la magia de flotación, y un premio codiciado por muchos.",
    planetIllustrationUrl: 'https://i.pinimg.com/736x/65/60/8a/65608a772e70609ff1f84ed737fa3326.jpg',
    mapImageUrl: 'https://i.pinimg.com/736x/b9/bf/34/b9bf34d23a4a6da247e2433ddae5eed8.jpg',
    landscapeImageUrls: [
      'https://i.pinimg.com/736x/17/ce/db/17cedbfe17033de0fcf5b39648012f65.jpg',
      'https://i.pinimg.com/736x/3a/70/3e/3a703e26312db393504a615d65409fbb.jpg',
      'https://i.pinimg.com/736x/61/d6/00/61d600f682373b7b5b92df7a75dbc84b.jpg',
      'https://i.pinimg.com/736x/3e/19/2b/3e192b9a94bd8a8904a794b879bccdcc.jpg',
    ],
    gravity: "Variable (Menor en islas superiores, mayor cerca del núcleo)",
    atmosphericComposition: "Rica en Éter, Oxígeno respirable en altitudes habitadas",
    numberOfMoons: 2,
    keyNationsOrPowers: ["El Consejo de Gremios de Aerilon", "La República de los Valles Profundos", "Los Nómadas del Mar de Nubes", "El Enclave de los Mecanistas Libres"],
    isPublic: true,
    isPredefined: true,
    ownerUserId: 'system',
    profileTheme: 'dark', 
    profileTitleColor: '#a855f7', // Purple
  }
];

const galleryWorldsAsPredefined: World[] = landingPageWorldsData
  .filter(galleryWorld => !initialPredefinedWorlds.some(pdWorld => pdWorld.name.toLowerCase() === galleryWorld.title.toLowerCase()))
  .map(galleryWorld => {
    let universeType = "Fantasía Clásica";
    let technologyLevel = "Medieval";
    let magicLevel = "Media / Común pero controlada";
    let profileTheme: 'light' | 'dark' = 'light';
    let profileTitleColor = DEFAULT_THEME_COLOR;

    const titleLower = galleryWorld.title.toLowerCase();
    if (titleLower.includes("neo-kyoto") || titleLower.includes("cyber")) {
      universeType = "Cyberpunk";
      technologyLevel = "Futurista Avanzado (Viajes Interestelares)";
      magicLevel = "Baja / Oculta";
      profileTheme = 'dark';
      profileTitleColor = '#0ea5e9'; // sky-500
    } else if (titleLower.includes("tierras agostadas") || titleLower.includes("apocalíptico")) {
      universeType = "Post-apocalíptico";
      technologyLevel = "Industrial Temprano (Restos)";
      magicLevel = "Sutil / Rara";
      profileTheme = 'dark';
      profileTitleColor = '#ca8a04'; // yellow-500 (amber)
    } else if (titleLower.includes("sylvandell")) {
      universeType = "Fantasía Clásica";
      technologyLevel = "Medieval";
      magicLevel = "Alta / Extrema y peligrosa";
      profileTheme = 'light';
      profileTitleColor = '#16a34a'; // green-600
    } else if (titleLower.includes("xylos")) {
      universeType = "Space Opera";
      technologyLevel = "Futurista Avanzado (Viajes Interestelares)";
      magicLevel = "Nula / Inexistente";
      profileTheme = 'dark';
      profileTitleColor = '#78716c'; // stone-500
    } else if (titleLower.includes("atlántida")) {
      universeType = "Urbano Fantástico";
      technologyLevel = "Tecnología Mágica/Arcanotecnología";
      magicLevel = "Media / Común pero controlada";
      profileTheme = 'light';
      profileTitleColor = '#06b6d4'; // cyan-500
    } else if (titleLower.includes("vacío consciente")) {
      universeType = "Otro";
      technologyLevel = "N/A";
      magicLevel = "Desbordada / Caótica";
      profileTheme = 'dark';
      profileTitleColor = '#a855f7'; // purple-500
    }

    return {
      id: `world-predefined-${galleryWorld.id}`,
      name: galleryWorld.title,
      universeType: universeType,
      technologyLevel: technologyLevel,
      magicLevel: magicLevel,
      continentsRegions: ["Región Principal", "Archipiélago Secundario", "Montañas Prohibidas"],
      predominantClimates: "Variado, con zonas templadas, áridas y frías.",
      dominantRaces: ["Humanos", "Elfos (Variante Local)", "Constructos Antiguos"],
      languagesSpoken: ["Común", "Lengua Arcana", "Dialectos Regionales"],
      governmentSystem: "Monarquía Constitucional",
      predominantReligions: "Panteón de Dioses Antiguos, Culto a la Tecnología Perdida",
      activeFactions: ["Gremio de Comerciantes Libres", "Orden de los Guardianes del Saber", "Sindicato Criminal 'La Garra'"],
      keyHistoricalConflicts: "La Guerra de los Mil Años, El Colapso Tecnológico",
      originStory: galleryWorld.description,
      mapImageUrl: undefined, 
      planetIllustrationUrl: galleryWorld.imageUrl,
      landscapeImageUrls: [],
      gravity: "1g Estándar",
      atmosphericComposition: "Similar a la Tierra",
      numberOfMoons: Math.floor(Math.random() * 3),
      keyNationsOrPowers: ["Reino Central", "Confederación de Ciudades-Estado del Este"],
      isPublic: true,
      isPredefined: true,
      ownerUserId: 'system',
      profileTheme: profileTheme,
      profileTitleColor: profileTitleColor,
    };
  });

export const PREDEFINED_WORLDS: World[] = [...initialPredefinedWorlds, ...galleryWorldsAsPredefined];
