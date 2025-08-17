

export enum FormStep {
  Identity = 1,
  BaseAttributes,
  Skills,
  PsychologicalTraits,
  SocialTraits,
  BeliefsPriorities,
  Narrative,
  OptionalFeatures, 
  Aesthetics,       
  Review,           
}

export enum SheetTheme {
  Light = 'light',
  Dark = 'dark',
  Game = 'game',
}

export type SheetLayout = 'poster' | 'tabs';

// --- World Module Types ---
export interface World {
  id: string;
  name: string;
  universeType: string;
  technologyLevel: string;
  magicLevel: string;
  continentsRegions: string[];
  predominantClimates: string;
  dominantRaces: string[];
  languagesSpoken: string[];
  governmentSystem: string;
  predominantReligions: string;
  activeFactions: string[];
  keyHistoricalConflicts: string;
  originStory: string;
  mapImageUrl?: string; // Illustration of the world map
  planetIllustrationUrl?: string; // Illustration of the planet from space
  landscapeImageUrls?: string[]; // Illustrations of characteristic landscapes
  gravity?: string; // E.g., "1g Estándar", "0.8g Ligera"
  atmosphericComposition?: string; // E.g., "Nitrógeno, Oxígeno", "Metano Denso"
  numberOfMoons?: number;
  keyNationsOrPowers?: string[]; // Major nations, empires, or significant powers
  isPublic: boolean;
  ownerUserId?: string; 
  isPredefined?: boolean;
  profileTheme?: 'light' | 'dark'; // Theme for the world's profile page
  profileTitleColor?: string; // Custom color for titles on the world's profile page
}

export const DEFAULT_WORLD: Omit<World, 'id' | 'ownerUserId' | 'isPredefined'> = {
  name: '',
  universeType: '',
  technologyLevel: '',
  magicLevel: '',
  continentsRegions: [],
  predominantClimates: '',
  dominantRaces: [],
  languagesSpoken: [],
  governmentSystem: '',
  predominantReligions: '',
  activeFactions: [],
  keyHistoricalConflicts: '',
  originStory: '',
  mapImageUrl: undefined,
  planetIllustrationUrl: undefined,
  landscapeImageUrls: [],
  gravity: '',
  atmosphericComposition: '',
  numberOfMoons: undefined,
  keyNationsOrPowers: [],
  isPublic: false, // Worlds default to private for user-created ones
  profileTheme: 'light', 
  profileTitleColor: '#3b82f6', 
};

// --- Sub-interfaces for Character ---
export interface CharacterIdentity {
  name: string;
  nickname?: string;
  age?: number;
  gender?: string;
  race: string;
  characterClass: string;
  rolePlayType?: string;
  alignment?: string;
  originLocation?: string;
  characterTags: string[];
  languagesSpoken: string[];
  affiliations: string[];
}

export interface CharacterBaseAttributes {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
  height?: string;
  weight?: string;
  energy: number;
  beauty: number;
  style: number;
  hygiene: number;
}

export type SkillsData = Record<string, number>;

export interface PsychologicalTraitsData {
  happiness: number;
  anxiety: number;
  patience: number;
  passion: number;
  humor: number;
  braveCowardly: number;
  reflectiveImpulsive: number;
  pacifistViolent: number;
  idealistPragmatic: number;
  isAmbitious: boolean;
  isPerfectionist: boolean;
  isJealous: boolean;
  isCreative: boolean;
  isDisciplined: boolean;
  isGrumpy: boolean;
  isOptimistic: boolean;
  isPessimistic: boolean;
  isCurious: boolean;
  isCautious: boolean;
}

export interface SocialTraitsData {
  socialCharisma: number;
  empathy: number;
  generosity: number;
  aggression: number;
  libido: number;
  honestDeceptive: number;
  leaderFollower: number;
  politeRude: number;
  introvertExtrovert: number;
  isFlirtatious: boolean;
  isForgiving: boolean;
  isTerrifying: boolean;
  isReliable: boolean;
  isManipulative: boolean;
  isGossipy: boolean;
  isLoyal: boolean;
  isSecretive: boolean;
  isJudgmental: boolean;
  isSupportive: boolean;
}

export type BeliefsData = Record<string, boolean>;
export type PrioritiesData = Record<string, number>;

export interface NarrativeData {
  personality: string;
  backstory: string;
  motivations: string;
  goalsShortTerm: string;
  goalsLongTerm: string;
  internalConflicts: string;
  externalConflicts: string;
  importantRelationships: string;
  equipmentSpecialArtifacts?: string;
  healthStatus?: string;
  phobiasFears?: string;
  scarsDistinctiveMarks?: string;
}

export interface AestheticsData {
  imageUrl?: string; // Portrait
  fullBodyImageUrl?: string; 
  fullBodyImagePrompt?: string; 
  themeColor: string;
  sheetStyle: SheetTheme;
  sheetLayout: SheetLayout;
}

export interface SpecialAbility {
  id: string;
  name: string;
  description?: string; 
  category: string;
  level: number; // 0-100
}

export interface CharacterOptionalFeatures {
  hasPartner: boolean;
  hasChildren: boolean;
  hasSiblings: boolean;
  hasPets: boolean;
  smokes: boolean;
  drinksAlcohol: boolean;
  hasCommittedCrimes: boolean;
  specialAbilities: SpecialAbility[];
}


// --- Comic Interface ---
export interface Comic {
  id: string;
  title: string;
  description?: string;
  coverImageUrl?: string;
  isPublic: boolean; 
}

// --- Art Piece Interface ---
export interface ArtPiece {
  id: string;
  imageUrl: string;
  title?: string;
  description?: string;
  isPublic: boolean; 
}

// --- Character Profile Page Section Reordering & Layout ---
export enum ProfileSectionKey {
  FULL_BODY_IMAGE = 'fullBodyImage',
  IDENTITY_SUMMARY_ATTRIBUTES = 'identitySummaryAttributes',
  SKILLS_OVERVIEW = 'skillsOverview',
  MIND_PSYCHOLOGY = 'mindPsychology',
  SOCIAL_TRAITS = 'socialTraits',
  BELIEFS_VALUES = 'beliefsValues',
  NARRATIVE_BACKGROUND = 'narrativeBackground',
  OPTIONAL_FEATURES = 'optionalFeatures'
}

export interface ProfileSectionLayout {
  id: string; // Unique ID for this specific instance of the section in the layout
  key: ProfileSectionKey;
  widthFraction: '1/1' | '1/2' | '1/3' | '2/3'; 
}

export interface ProfileLayoutRow {
  id: string; // Unique ID for React key
  sections: ProfileSectionLayout[];
}

// --- Main Character Interface ---
export interface Character {
  id: string;
  worldId: string; // Link to a World
  identity: CharacterIdentity;
  baseAttributes: CharacterBaseAttributes;
  skills: SkillsData;
  psychologicalTraits: PsychologicalTraitsData;
  socialTraits: SocialTraitsData;
  beliefs: BeliefsData;
  priorities: PrioritiesData;
  narrative: NarrativeData;
  aesthetics: AestheticsData;
  optionalFeatures: CharacterOptionalFeatures;
  comics: Comic[];
  artGallery: ArtPiece[];
  isPublic: boolean; 
  profileLayout?: ProfileLayoutRow[]; 
  profileSectionOrder?: ProfileSectionKey[]; // Kept for potential migration of very old data
}

export type PartialCharacterRecursive = {
  [P in keyof Character]?: Character[P] extends object ? Partial<Character[P]> : Character[P];
};


// --- Default Character ---
export const DEFAULT_CHARACTER_IDENTITY: CharacterIdentity = {
  name: '',
  nickname: '',
  age: undefined,
  gender: '',
  race: '',
  characterClass: '',
  rolePlayType: '',
  alignment: '',
  originLocation: '',
  characterTags: [],
  languagesSpoken: [],
  affiliations: [],
};

export const DEFAULT_CHARACTER_BASE_ATTRIBUTES: CharacterBaseAttributes = {
  strength: 10,
  dexterity: 10,
  constitution: 10,
  intelligence: 10,
  wisdom: 10,
  charisma: 10,
  height: '',
  weight: '',
  energy: 50,
  beauty: 50,
  style: 50,
  hygiene: 50,
};

export const DEFAULT_SKILLS: SkillsData = {
  perception: 0,
  persuasion: 0,
  technology: 0,
  cooking: 0,
  combatMelee: 0,
  combatRanged: 0,
  magicUse: 0,
  stealth: 0,
  survival: 0,
  medicine: 0,
  athletics: 0,
  acrobatics: 0,
  investigation: 0,
  intimidation: 0,
  performance: 0,
  history: 0,
  animalHandling: 0,
  insight: 0,
};

export const DEFAULT_PSYCHOLOGICAL_TRAITS: PsychologicalTraitsData = {
  happiness: 50,
  anxiety: 50,
  patience: 50,
  passion: 50,
  humor: 50,
  braveCowardly: 50,
  reflectiveImpulsive: 50,
  pacifistViolent: 50,
  idealistPragmatic: 50,
  isAmbitious: false,
  isPerfectionist: false,
  isJealous: false,
  isCreative: false,
  isDisciplined: false,
  isGrumpy: false,
  isOptimistic: false,
  isPessimistic: false,
  isCurious: false,
  isCautious: false,
};

export const DEFAULT_SOCIAL_TRAITS: SocialTraitsData = {
  socialCharisma: 50,
  empathy: 50,
  generosity: 50,
  aggression: 50,
  libido: 50,
  honestDeceptive: 50,
  leaderFollower: 50,
  politeRude: 50,
  introvertExtrovert: 50,
  isFlirtatious: false,
  isForgiving: false,
  isTerrifying: false,
  isReliable: false,
  isManipulative: false,
  isGossipy: false,
  isLoyal: false,
  isSecretive: false,
  isJudgmental: false,
  isSupportive: false,
};

export const DEFAULT_BELIEFS: BeliefsData = {
  higherPower: false,
  luck: false,
  magicExists: false,
  goodAndEvilAreAbsolutes: false,
  scienceOverFaith: false,
  fateIsPredetermined: false,
  afterlifeExists: false,
  allLifeIsSacred: false,
};

export const DEFAULT_PRIORITIES: PrioritiesData = {
  family: 3,
  friends: 3,
  justice: 3,
  health: 3,
  opinionsOfOthers: 3,
  power: 3,
  knowledge: 3,
  wealth: 3,
  love: 3,
  freedom: 3,
  community: 3,
  selfImprovement: 3,
};

export const DEFAULT_NARRATIVE: NarrativeData = {
  personality: '',
  backstory: '',
  motivations: '',
  goalsShortTerm: '',
  goalsLongTerm: '',
  internalConflicts: '',
  externalConflicts: '',
  importantRelationships: '',
  equipmentSpecialArtifacts: '',
  healthStatus: '',
  phobiasFears: '',
  scarsDistinctiveMarks: '',
};

export const DEFAULT_AESTHETICS: AestheticsData = {
  imageUrl: undefined,
  fullBodyImageUrl: undefined,
  fullBodyImagePrompt: '',
  themeColor: '#4f46e5',
  sheetStyle: SheetTheme.Light,
  sheetLayout: 'poster',
};

export const DEFAULT_CHARACTER_OPTIONAL_FEATURES: CharacterOptionalFeatures = {
  hasPartner: false,
  hasChildren: false,
  hasSiblings: false,
  hasPets: false,
  smokes: false,
  drinksAlcohol: false,
  hasCommittedCrimes: false,
  specialAbilities: [], 
};

export const DEFAULT_PROFILE_SECTION_ORDER: ProfileSectionKey[] = [
  ProfileSectionKey.FULL_BODY_IMAGE,
  ProfileSectionKey.IDENTITY_SUMMARY_ATTRIBUTES,
  ProfileSectionKey.SKILLS_OVERVIEW,
  ProfileSectionKey.MIND_PSYCHOLOGY,
  ProfileSectionKey.SOCIAL_TRAITS,
  ProfileSectionKey.BELIEFS_VALUES,
  ProfileSectionKey.NARRATIVE_BACKGROUND,
  ProfileSectionKey.OPTIONAL_FEATURES,
];

export const DEFAULT_PROFILE_LAYOUT: ProfileLayoutRow[] = DEFAULT_PROFILE_SECTION_ORDER.map((key, index) => ({
  id: `row-${index}-${Date.now()}`,
  sections: [{ id: `section-${key}-${index}-${Date.now()}`, key, widthFraction: '1/1' }],
}));


export const DEFAULT_CHARACTER: Character = {
  id: '',
  worldId: '', 
  identity: { ...DEFAULT_CHARACTER_IDENTITY },
  baseAttributes: { ...DEFAULT_CHARACTER_BASE_ATTRIBUTES },
  skills: { ...DEFAULT_SKILLS },
  psychologicalTraits: { ...DEFAULT_PSYCHOLOGICAL_TRAITS },
  socialTraits: { ...DEFAULT_SOCIAL_TRAITS },
  beliefs: { ...DEFAULT_BELIEFS },
  priorities: { ...DEFAULT_PRIORITIES },
  narrative: { ...DEFAULT_NARRATIVE },
  aesthetics: { ...DEFAULT_AESTHETICS },
  optionalFeatures: { ...DEFAULT_CHARACTER_OPTIONAL_FEATURES },
  comics: [],
  artGallery: [],
  isPublic: true, 
  profileLayout: JSON.parse(JSON.stringify(DEFAULT_PROFILE_LAYOUT)), 
};

// --- AI Calibration Assistant Types ---
export type UserAnswers = Record<string, string>;

export interface CalibratedAttributes {
  baseAttributes?: Partial<CharacterBaseAttributes>;
  psychologicalTraits?: Partial<PsychologicalTraitsData>;
  socialTraits?: Partial<SocialTraitsData>;
}

// --- User Profile Types ---
export interface UserProfile {
  username: string;
  bio?: string;
  avatarUrl?: string;
  creatorTags: string[];
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  username: 'OCVerse Autor',
  bio: 'Un apasionado creador de mundos y personajes.',
  avatarUrl: undefined,
  creatorTags: [],
};

// --- Gallery Page Types ---
export type GalleryItemType = 'character' | 'world' | 'comic'; // Removed 'artPiece' for now as it's part of character

export interface GalleryItem {
  id: string;
  type: GalleryItemType;
  imageUrl?: string;
  title: string;
  creator: string;
  description: string;
  tags: string[];
  sourceData: Character | World | Comic; // Holds the original data
  worldName?: string; // For characters, to display their world
  isPublic: boolean; // Make non-optional, ensure it's always set
}

export interface GalleryFilters {
  searchTerm: string;
  selectedType: GalleryItemType | 'all';
}