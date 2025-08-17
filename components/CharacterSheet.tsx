
import React, { useState }  from 'react';
import { Character, SheetTheme, SkillsData, PsychologicalTraitsData, SocialTraitsData, NarrativeData, SheetLayout, SpecialAbility } from '../types';
import { Card } from './ui/Card';
import { RadarChart } from './ui/RadarChart';
import {
    SKILL_NAMES, PSYCHOLOGICAL_TRAIT_CHECKBOXES, SOCIAL_TRAIT_CHECKBOXES,
    BELIEF_NAMES, PRIORITY_NAMES, BIPOLAR_SLIDER_LABELS, NARRATIVE_SECTION_TITLES_ES,
    BASE_ATTRIBUTE_NAMES_ES, CLASS_THEME_COLORS, DEFAULT_THEME_COLOR, FALLBACK_THEME_COLOR
} from '../constants';


// Helper para determinar el color del tema a mostrar
const getDisplayThemeColor = (character: Character): string => {
  const userColor = character.aesthetics.themeColor;
  if (userColor && userColor.toLowerCase() !== DEFAULT_THEME_COLOR.toLowerCase()) {
    return userColor;
  }
  const classColor = CLASS_THEME_COLORS[character.identity.characterClass];
  return classColor || FALLBACK_THEME_COLOR;
};

const TagPillSheet: React.FC<{ tag: string; themeColor: string; isGameTheme?: boolean; isDarkMode?: boolean; }> = ({ tag, themeColor, isGameTheme, isDarkMode }) => (
  <span
    className={`text-[9px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap border
      ${isGameTheme ? 'font-mono' : ''}
    `}
    style={{
      backgroundColor: isGameTheme ? `${themeColor}30` : (isDarkMode ? `${themeColor}25` : `${themeColor}15`),
      color: isGameTheme ? (isDarkMode ? `${themeColor}dd` : `${themeColor}ff`) : (isDarkMode ? `${themeColor}cc` : `${themeColor}dd`),
      borderColor: isGameTheme ? `${themeColor}99` : (isDarkMode ? `${themeColor}50` : `${themeColor}40`)
    }}
  >
    {tag.startsWith('#') ? tag : `#${tag}`}
  </span>
);


const AttributeDisplay: React.FC<{ label: string; value: string | number | undefined; isDarkMode: boolean; accentColor: string; isGameTheme?: boolean; small?: boolean; }> = ({ label, value, isDarkMode, accentColor, isGameTheme, small }) => {
  const labelColor = isDarkMode ? 'text-neutral-300' : 'text-neutral-600';
  const bgColor = isGameTheme ? (isDarkMode ? 'bg-neutral-700/70' : 'bg-neutral-200/70') : (isDarkMode ? 'bg-neutral-700/50' : 'bg-neutral-100/70');
  const padding = small ? 'px-2.5 py-1.5' : 'px-3.5';
  const textSize = small ? 'text-[11px]' : 'text-xs';
  const valueTextSize = small ? 'text-xs' : 'text-sm';
  const heightClass = small ? 'h-8' : 'h-10';
  return (
    <div className={`flex justify-between items-center ${heightClass} ${padding} ${bgColor} rounded-lg mb-1.5 shadow-sm ${isGameTheme ? 'border border-neutral-600/50 dark:border-neutral-500/50' : ''}`}>
      <span className={`${textSize} font-medium uppercase tracking-wider ${labelColor}`}>{label}:</span>
      <span className={`${valueTextSize} font-bold`} style={{color: accentColor}}>{value ?? 'N/A'}</span>
    </div>
  );
};

const SectionTitle: React.FC<{ title: string; themeColor: string; isDarkMode: boolean; icon?: React.ReactNode; isGameTheme?: boolean; small?: boolean; }> = ({ title, themeColor, isDarkMode, icon, isGameTheme, small }) => {
  const textColor = isDarkMode ? 'text-neutral-100' : 'text-neutral-800';
  const fontSize = small ? 'text-lg' : 'text-xl';
  const gameThemeBorderStyle = isGameTheme ? { borderImage: `linear-gradient(to right, ${themeColor}, ${isDarkMode ? '#333' : '#ddd'}) 1`, borderImageSlice: 1 } : { borderBottom: `2px solid ${themeColor}`};
  return (
    <div
      className={`flex items-center ${fontSize} font-bold ${textColor} mb-3 pb-1.5 ${isGameTheme ? 'border-b-2' : ''}`}
      style={gameThemeBorderStyle}
    >
      {icon && <span className="mr-2.5 opacity-80" style={{color: themeColor}}>{icon}</span>}
      {title}
    </div>
  );
};

const TraitListDisplay: React.FC<{ traits: Record<string, boolean>, labels: Record<string, string>, titleKey: 'otherPsychological' | 'otherSocial' | 'personalQuestionnaire', themeColor: string, isDarkMode: boolean, isGameTheme?: boolean }> = ({ traits, labels, titleKey, themeColor, isDarkMode, isGameTheme }) => {
  const activeTraits = Object.entries(traits)
    .filter(([, isActive]) => isActive)
    .map(([key]) => labels[key] || key);

  if (activeTraits.length === 0 && titleKey !== 'personalQuestionnaire') return null; 

  const titleText = titleKey === 'otherPsychological' ? 'Adicional (Psicológico)' : titleKey === 'otherSocial' ? 'Adicional (Social)' : 'Cuestionario Personal';
  const headingColor = isDarkMode ? 'text-neutral-300' : 'text-neutral-700';
  const listItemColor = isDarkMode ? 'text-neutral-100' : 'text-neutral-800';
  const gameThemeTitleStyle = isGameTheme ? { backgroundColor: `${themeColor}20`, padding: '2px 4px', display: 'inline-block' } : {};

  return (
    <div className="mb-3 mt-3">
      <h3
        className={`text-xs font-semibold uppercase tracking-wider ${headingColor} mb-1.5 pb-0.5`}
        style={isGameTheme ? { borderBottom: `1px dashed ${themeColor}80`, ...gameThemeTitleStyle} : { borderBottom: `1px dotted ${themeColor}80`}}
      >
        {titleText}
      </h3>
      <ul className={`space-y-1 pl-0.5 ${isGameTheme ? 'text-[10px]' : 'text-sm'}`}>
        {Object.entries(labels).map(([key, label]) => {
           if (titleKey === 'personalQuestionnaire') {
             const answer = traits[key] ? 'Sí' : 'No';
             return (
               <li key={key} className={`${listItemColor} flex items-center`}>
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1.5 flex-shrink-0" style={{color: traits[key] ? themeColor : (isDarkMode ? '#666' : '#999')}} viewBox="0 0 20 20" fill="currentColor">
                   <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                 </svg>
                 {label}: <span className="font-semibold ml-1" style={{color: traits[key] ? themeColor : 'inherit'}}>{answer}</span>
               </li>
             );
           }
           if (traits[key]) { 
             return (
               <li key={key} className={`${listItemColor} flex items-center`}>
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1.5 flex-shrink-0" style={{color: themeColor}} viewBox="0 0 20 20" fill="currentColor">
                   <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                 </svg>
                 {label}
               </li>
             );
           }
           return null;
        })}
        {titleKey !== 'personalQuestionnaire' && activeTraits.length === 0 && (
             <li className={`${listItemColor} italic opacity-70`}>Ninguno</li>
        )}
      </ul>
    </div>
  );
};

const StringListDisplay: React.FC<{ items: string[]; title: string; themeColor: string; isDarkMode: boolean; isGameTheme?: boolean; small?: boolean }> = ({ items, title, themeColor, isDarkMode, isGameTheme, small }) => {
  if (!items || items.length === 0) return null;
  const headingColor = isDarkMode ? 'text-neutral-300' : 'text-neutral-700';
  const gameThemeTitleStyle = isGameTheme ? { backgroundColor: `${themeColor}20`, padding: '2px 4px', display: 'inline-block' } : {};

  return (
    <div className="mb-3">
      <h3
        className={`text-xs font-semibold uppercase tracking-wider ${headingColor} mb-1.5 pb-0.5`}
        style={isGameTheme ? { borderBottom: `1px dashed ${themeColor}80`, ...gameThemeTitleStyle } : { borderBottom: `1px dotted ${themeColor}80` }}
      >
        {title}
      </h3>
      <div className={`flex flex-wrap gap-1.5 ${isGameTheme ? 'mt-1' : ''}`}>
        {items.map(item => (
            <TagPillSheet key={item} tag={item} themeColor={themeColor} isGameTheme={isGameTheme} isDarkMode={isDarkMode}/>
        ))}
      </div>
    </div>
  );
};

const SpecialAbilitiesDisplay: React.FC<{ abilities: SpecialAbility[]; themeColor: string; isDarkMode: boolean; isGameTheme?: boolean; small?: boolean }> = ({ abilities, themeColor, isDarkMode, isGameTheme, small }) => {
  if (!abilities || abilities.length === 0) return null;
  const headingColor = isDarkMode ? 'text-neutral-300' : 'text-neutral-700';
  const itemTextColor = isDarkMode ? 'text-neutral-100' : 'text-neutral-800';
  const gameThemeTitleStyle = isGameTheme ? { backgroundColor: `${themeColor}20`, padding: '2px 4px', display: 'inline-block' } : {};
  const textSizeClass = small ? (isGameTheme ? 'text-[9px]' : 'text-xs') : (isGameTheme ? 'text-[10px]' : 'text-sm');

  return (
    <div className="mb-3">
      <h3
        className={`text-xs font-semibold uppercase tracking-wider ${headingColor} mb-2 pb-0.5`}
        style={isGameTheme ? { borderBottom: `1px dashed ${themeColor}80`, ...gameThemeTitleStyle } : { borderBottom: `1px dotted ${themeColor}80` }}
      >
        Poderes y Habilidades Especiales
      </h3>
      <ul className={`space-y-1.5 ${isGameTheme ? 'mt-1.5' : ''}`}>
        {abilities.map(ability => (
          <li key={ability.id} className={`p-2 rounded-md ${isGameTheme ? (isDarkMode ? 'bg-neutral-700/50 border border-neutral-600/50' : 'bg-neutral-200/50 border border-neutral-300/50') : (isDarkMode ? 'bg-neutral-700/40' : 'bg-neutral-100/60')} ${textSizeClass}`}>
            <div className={`font-semibold ${itemTextColor}`} style={{color: themeColor}}>{ability.name}</div>
            <div className={`text-[0.9em] ${isDarkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Categoría: <span className="font-medium">{ability.category}</span>
            </div>
            <div className={`text-[0.9em] ${isDarkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Nivel: <span className="font-medium">{ability.level}/100</span>
            </div>
            {ability.description && (
              <p className={`text-[0.85em] mt-1 pt-1 border-t ${isDarkMode ? 'border-neutral-600/70 text-neutral-300' : 'border-neutral-300/70 text-neutral-600'} leading-snug whitespace-pre-wrap`}>
                {ability.description}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};


const SliderDisplay: React.FC<{label: string, value: number, minLabel?: string, maxLabel?: string, themeColor: string, isDarkMode: boolean, isGameTheme?: boolean}> = ({label, value, minLabel, maxLabel, themeColor, isDarkMode, isGameTheme}) => {
  const percentage = Math.max(0, Math.min(100, value));
  const labelTextColor = isDarkMode ? 'text-neutral-300' : 'text-neutral-600';
  const trackBgColor = isGameTheme ? (isDarkMode ? 'bg-neutral-600' : 'bg-neutral-400') : (isDarkMode ? 'bg-neutral-700' : 'bg-neutral-300');
  const valueTextColor = themeColor;
  const gameThemeSliderHeight = isGameTheme ? 'h-2' : 'h-1.5';
  const gameThemeThumb = isGameTheme ? `[&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black dark:[&::-webkit-slider-thumb]:border-neutral-300` : '';


  return (
    <div className="mb-2.5">
      <div className={`flex justify-between items-center text-[11px] ${labelTextColor} mb-1`}>
        <span className="font-medium">{minLabel ? `${minLabel} / ${maxLabel}` : label}</span>
        <span className="font-bold text-xs" style={{color: valueTextColor}}>{value}%</span>
      </div>
      <div className={`w-full ${trackBgColor} rounded-full ${gameThemeSliderHeight} overflow-hidden ${isGameTheme ? 'border border-neutral-500/50' : ''}`}>
        <div
          className={`${gameThemeSliderHeight} rounded-full ${gameThemeThumb}`}
          style={{ width: `${percentage}%`, backgroundColor: themeColor }}
        />
      </div>
    </div>
  );
};

const RatingDisplay: React.FC<{label: string, value: number, themeColor: string, isDarkMode: boolean, maxRating?: number, isGameTheme?:boolean}> = ({label, value, themeColor, isDarkMode, maxRating = 5, isGameTheme}) => {
  const labelColor = isDarkMode ? 'text-neutral-300' : 'text-neutral-600';
  const inactiveStarColor = isGameTheme ? (isDarkMode ? 'text-neutral-500' : 'text-neutral-400') : (isDarkMode ? 'text-neutral-600' : 'text-neutral-300');
  const starSize = isGameTheme ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center justify-between mb-1">
      <span className={`text-[11px] font-medium ${labelColor}`}>{label}:</span>
      <div className="flex">
        {[...Array(maxRating)].map((_, i) => (
          <svg key={i} xmlns="http://www.w3.org/2000/svg" className={`${starSize} ${i < value ? '' : inactiveStarColor}`} viewBox="0 0 20 20" fill="currentColor" style={ i < value ? {color: themeColor} : {}}>
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    </div>
  );
};

const prepareBooleanTraitsForDisplay = (
    traitsData: Character['psychologicalTraits'] | Character['socialTraits'],
    checkboxKeyMap: Record<string, string>
): Record<string, boolean> => {
    const booleanTraits: Record<string, boolean> = {};
    for (const key in checkboxKeyMap) {
        if (Object.prototype.hasOwnProperty.call(traitsData, key) && typeof (traitsData as any)[key] === 'boolean') {
            booleanTraits[key] = (traitsData as any)[key];
        }
    }
    return booleanTraits;
};

const OPTIONAL_FEATURES_QUESTIONNAIRE_LABELS: Record<keyof Omit<Character['optionalFeatures'], 'specialAbilities'>, string> = {
    hasPartner: "¿Tiene pareja?",
    hasChildren: "¿Tiene hijos/as?",
    hasSiblings: "¿Tiene hermanos/as?",
    hasPets: "¿Tiene mascotas?",
    smokes: "¿Fuma?",
    drinksAlcohol: "¿Bebe alcohol?",
    hasCommittedCrimes: "¿Ha cometido crímenes?",
};


const GameThemeSpecifics = {
    bgPatternUrl: "data:image/svg+xml,%3Csvg width='52' height='26' viewBox='0 0 52 26' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Cpath d='M10 10c0-2.21-1.79-4-4-4-3.314 0-6-2.686-6-6h2c0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4v2c-3.314 0-6-2.686-6-6 0-2.21-1.79-4-4-4zm25.464-1.95l8.486 8.486-1.414 1.414-8.486-8.486 1.414-1.414z' /%3E%3C/g%3E%3C/g%3E%3C/svg%3E",
    fontFamily: "'Press Start 2P', monospace",
};

interface CharacterSheetProps {
  character: Character;
  sheetRef?: React.RefObject<HTMLDivElement>;
}

const PosterCharacterSheet: React.FC<CharacterSheetProps> = ({ character, sheetRef }) => {
  const { identity, baseAttributes, skills, psychologicalTraits, socialTraits, beliefs, priorities, narrative, aesthetics, optionalFeatures } = character;
  const displayThemeColor = getDisplayThemeColor(character);

  const isDarkMode = aesthetics.sheetStyle === SheetTheme.Dark;
  const isGameTheme = aesthetics.sheetStyle === SheetTheme.Game;

  const CSheetColors = {
    mainTextAndDarkClass: isDarkMode ? 'dark text-neutral-100' : 'text-neutral-900',
    identityName: displayThemeColor,
    identityNickname: isDarkMode ? 'text-neutral-400' : 'text-neutral-500',
    identityRaceClass: isDarkMode ? 'text-neutral-100' : 'text-neutral-800',
    identityDetails: isDarkMode ? 'text-neutral-300' : 'text-neutral-600',
    narrativeParagraphBg: isGameTheme ? (isDarkMode ? 'bg-black/30' : 'bg-white/30') : (isDarkMode ? 'bg-neutral-700/60' : 'bg-neutral-100/80'),
    narrativeParagraphText: isDarkMode ? 'text-neutral-100' : 'text-neutral-800',
    placeholderText: isDarkMode ? 'text-neutral-500' : 'text-neutral-400',
    imagePlaceholderBg: isDarkMode ? 'bg-neutral-700' : 'bg-neutral-200',
    imagePlaceholderIcon: isDarkMode ? 'text-neutral-500' : 'text-neutral-400',
  };

  const sheetContainerClasses = `
    w-full max-w-3xl mx-auto p-6 md:p-8
    ${CSheetColors.mainTextAndDarkClass}
    ${isGameTheme ? 'border-4 shadow-amber-400/40' : 'shadow-xl'}
  `;

  const placeholderImage = (title: string = 'Retrato del Personaje', forFullBody: boolean = false) => (
    <div className={`w-full ${forFullBody ? 'h-96' : 'h-72'} rounded-lg flex flex-col items-center justify-center ${CSheetColors.imagePlaceholderIcon} ${CSheetColors.imagePlaceholderBg} border-2 border-dashed ${isDarkMode ? 'border-neutral-600' : 'border-neutral-300'} ${isGameTheme ? 'border-neutral-500' : ''} mb-4`}>
      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-70 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      <span className="text-xs">{title}</span>
    </div>
  );

  const psychCheckboxTraits = prepareBooleanTraitsForDisplay(psychologicalTraits, PSYCHOLOGICAL_TRAIT_CHECKBOXES);
  const socialCheckboxTraits = prepareBooleanTraitsForDisplay(socialTraits, SOCIAL_TRAIT_CHECKBOXES);

  const personalQuestionnaireData: Record<string, boolean> = {
    hasPartner: optionalFeatures.hasPartner,
    hasChildren: optionalFeatures.hasChildren,
    hasSiblings: optionalFeatures.hasSiblings,
    hasPets: optionalFeatures.hasPets,
    smokes: optionalFeatures.smokes,
    drinksAlcohol: optionalFeatures.drinksAlcohol,
    hasCommittedCrimes: optionalFeatures.hasCommittedCrimes,
  };

  const beliefsListColor = isDarkMode ? 'text-neutral-200' : 'text-neutral-700';

  const newNarrativeFields = [
    'equipmentSpecialArtifacts', 'healthStatus', 'phobiasFears', 'scarsDistinctiveMarks'
  ] as const;

  return (
    <div
        ref={sheetRef}
        className={`character-sheet-render-area p-1
            ${isDarkMode ? 'bg-neutral-900' : (isGameTheme ? 'bg-neutral-800' : 'bg-gray-100')}
            ${isGameTheme ? `font-mono tracking-tight` : ''}
        `}
        style={isGameTheme ? { backgroundImage: `url("${GameThemeSpecifics.bgPatternUrl}")` } : {}}
    >
      <Card
        darkMode={isDarkMode || isGameTheme}
        className={`${sheetContainerClasses} rounded-lg`}
        style={{
            borderColor: isGameTheme ? displayThemeColor : undefined,
            borderWidth: isGameTheme ? '4px' : undefined,
            borderStyle: isGameTheme ? 'solid' : undefined,
            boxShadow: isGameTheme ? `0 0 15px ${displayThemeColor}50, 0 0 5px ${displayThemeColor}90 inset` : undefined,
            background: isGameTheme && isDarkMode ? '#1a1a1a' : (isGameTheme ? '#f0e6d2' : undefined),
        }}
      >
        <header className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4 mb-8 items-center">
          <div className="md:col-span-4 flex flex-col items-center">
            {aesthetics.imageUrl ? (
              <img src={aesthetics.imageUrl} alt={identity.name || 'Imagen del Personaje'} className={`w-full h-auto max-h-96 object-cover rounded-md shadow-lg ${isGameTheme ? 'border-2 border-black dark:border-neutral-300 image-pixelated' : ''}`} />
            ) : placeholderImage('Retrato Principal')}
          </div>
          <div className="md:col-span-8 text-center md:text-left">
            <h1 className={`text-4xl lg:text-5xl font-extrabold mb-1.5 ${isGameTheme ? 'drop-shadow-sm' : ''}`} style={{color: CSheetColors.identityName}}>{identity.name || "Nombre Personaje"}</h1>
            {identity.nickname && <p className={`text-lg italic ${CSheetColors.identityNickname} mb-2`}>"{identity.nickname}"</p>}
            <p className={`text-xl font-semibold ${CSheetColors.identityRaceClass} mb-2`}>
              {identity.race || "Raza"} - {identity.characterClass || "Clase"}
            </p>
            {identity.characterTags && identity.characterTags.length > 0 && (
                <div className={`flex flex-wrap gap-1.5 mb-2 ${isGameTheme ? 'justify-center md:justify-start' : 'justify-center md:justify-start'}`}>
                    {identity.characterTags.slice(0, 5).map(tag => <TagPillSheet key={tag} tag={tag} themeColor={displayThemeColor} isGameTheme={isGameTheme} isDarkMode={isDarkMode} />)}
                </div>
            )}
            <div className={`text-xs space-y-0.5 ${CSheetColors.identityDetails}`}>
                {identity.alignment && <p>Alineación: <span className="font-medium">{identity.alignment}</span></p>}
                {identity.originLocation && <p>Origen: <span className="font-medium">{identity.originLocation}</span></p>}
                {identity.age != null && identity.age > 0 && <p>Edad: <span className="font-medium">{identity.age}</span></p>}
                {identity.gender && <p>Género: <span className="font-medium">{identity.gender}</span></p>}
                {baseAttributes.height && <p>Altura: <span className="font-medium">{baseAttributes.height}</span></p>}
                {baseAttributes.weight && <p>Peso: <span className="font-medium">{baseAttributes.weight}</span></p>}
                {identity.rolePlayType && <p>Rol: <span className="font-medium">{identity.rolePlayType}</span></p>}
            </div>
            {identity.languagesSpoken && identity.languagesSpoken.length > 0 && (
                 <StringListDisplay items={identity.languagesSpoken} title="Idiomas" themeColor={displayThemeColor} isDarkMode={isDarkMode} isGameTheme={isGameTheme} small />
            )}
            {identity.affiliations && identity.affiliations.length > 0 && (
                 <StringListDisplay items={identity.affiliations} title="Afiliaciones" themeColor={displayThemeColor} isDarkMode={isDarkMode} isGameTheme={isGameTheme} small />
            )}
          </div>
        </header>

        <section className="mb-8">
          <SectionTitle title="Atributos Base y Físico" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-0">
            <AttributeDisplay label="Fuerza" value={baseAttributes.strength} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme}/>
            <AttributeDisplay label="Destreza" value={baseAttributes.dexterity} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme}/>
            <AttributeDisplay label="Constitución" value={baseAttributes.constitution} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme}/>
            <AttributeDisplay label="Inteligencia" value={baseAttributes.intelligence} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme}/>
            <AttributeDisplay label="Sabiduría" value={baseAttributes.wisdom} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme}/>
            <AttributeDisplay label="Carisma RPG" value={baseAttributes.charisma} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme}/>
          </div>
          <div className="mt-5 space-y-3">
            <SliderDisplay label="Energía/Vitalidad" value={baseAttributes.energy} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Belleza/Atractivo" value={baseAttributes.beauty} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Estilo/Presencia" value={baseAttributes.style} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Higiene/Cuidado" value={baseAttributes.hygiene} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
          </div>
        </section>

        {Object.values(skills).some(val => val > 0) && (
          <section className="mb-8">
            <SectionTitle title="Habilidades" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5">
              {Object.entries(SKILL_NAMES).map(([key, label]) => (
                skills[key] > 0 && <SliderDisplay key={key} label={label} value={skills[key]} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 mb-8">
          <section>
            <SectionTitle title="Mente y Psicología" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Felicidad" value={psychologicalTraits.happiness} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Ansiedad" value={psychologicalTraits.anxiety} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Paciencia" value={psychologicalTraits.patience} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Pasión" value={psychologicalTraits.passion} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Humor" value={psychologicalTraits.humor} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            {Object.entries(BIPOLAR_SLIDER_LABELS)
              .filter(([key]) => key in psychologicalTraits)
              .map(([key, labelsData]) => (
                <SliderDisplay key={key} label="" value={psychologicalTraits[key as keyof typeof psychologicalTraits] as number} minLabel={labelsData.min} maxLabel={labelsData.max} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            ))}
            <TraitListDisplay traits={psychCheckboxTraits} labels={PSYCHOLOGICAL_TRAIT_CHECKBOXES} titleKey="otherPsychological" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
          </section>
          <section>
            <SectionTitle title="Rasgos Sociales" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Carisma Social" value={socialTraits.socialCharisma} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Empatía" value={socialTraits.empathy} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Generosidad" value={socialTraits.generosity} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Agresión" value={socialTraits.aggression} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            <SliderDisplay label="Libido" value={socialTraits.libido} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
             {Object.entries(BIPOLAR_SLIDER_LABELS)
              .filter(([key]) => key in socialTraits)
              .map(([key, labelsData]) => (
                <SliderDisplay key={key} label="" value={socialTraits[key as keyof typeof socialTraits] as number} minLabel={labelsData.min} maxLabel={labelsData.max} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            ))}
            <TraitListDisplay traits={socialCheckboxTraits} labels={SOCIAL_TRAIT_CHECKBOXES} titleKey="otherSocial" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
          </section>
        </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 mb-8">
            <section>
                <SectionTitle title="Creencias" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                 {Object.values(beliefs).some(v => v === true) ? (
                    <ul className={`space-y-1.5 pl-1 ${isGameTheme ? 'text-[10px]' : 'text-sm'}`}>
                    {Object.entries(BELIEF_NAMES).map(([key, label]) => (
                        beliefs[key] && (
                            <li key={key} className={`${beliefsListColor} flex items-center`}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-2 flex-shrink-0 opacity-80" style={{color: displayThemeColor}} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                                {label}
                            </li>
                        )
                    ))}
                    </ul>
                ) : (
                    <p className={`italic ${CSheetColors.placeholderText} ${isGameTheme ? 'text-xs' : 'text-sm'}`}>Sin creencias destacadas.</p>
                )}
            </section>
            <section>
                <SectionTitle title="Prioridades" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                 {Object.values(priorities).some(val => val > 0) ? (
                    Object.entries(PRIORITY_NAMES).map(([key, label]) => (
                        priorities[key] > 0 && <RatingDisplay key={key} label={label} value={priorities[key]} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                    ))
                  ) : (
                     <p className={`italic ${CSheetColors.placeholderText} ${isGameTheme ? 'text-xs' : 'text-sm'}`}>Sin prioridades destacadas.</p>
                  )}
            </section>
        </div>

        {Object.values(narrative).some(val => val && val.length > 0) || newNarrativeFields.some(key => narrative[key] && narrative[key]!.length > 0) ? (
          <section className="space-y-6 mb-8">
            {(Object.keys(narrative) as Array<keyof NarrativeData>).map(key => {
              const title = NARRATIVE_SECTION_TITLES_ES[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
              const text = narrative[key];
              if (!text || text.trim() === '') return null;
              return (
                <div key={key}>
                  <SectionTitle title={title} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                  <p className={`${CSheetColors.narrativeParagraphText} whitespace-pre-wrap ${isGameTheme ? 'text-xs' : 'text-sm'} leading-relaxed ${CSheetColors.narrativeParagraphBg} p-4 rounded-md shadow-inner ${isGameTheme ? 'border border-neutral-600/50 dark:border-neutral-500/50' : ''}`}>
                    {text}
                  </p>
                </div>
              );
            })}
          </section>
        ) : (
             <section className="mt-4 mb-8">
                <SectionTitle title="Historia Narrativa" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                <p className={`italic ${CSheetColors.placeholderText} ${isGameTheme ? 'text-xs' : 'text-sm'}`}>Sin detalles narrativos.</p>
            </section>
        )}

        {(optionalFeatures.specialAbilities.length > 0 || Object.values(optionalFeatures).some(v => typeof v === 'boolean')) && (
             <section className="mb-8">
                <SectionTitle title="Habilidades Avanzadas y Detalles Personales" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                <TraitListDisplay traits={personalQuestionnaireData} labels={OPTIONAL_FEATURES_QUESTIONNAIRE_LABELS} titleKey="personalQuestionnaire" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} />
                {optionalFeatures.specialAbilities.length > 0 && (
                     <SpecialAbilitiesDisplay abilities={optionalFeatures.specialAbilities} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} />
                )}
            </section>
        )}

        {aesthetics.fullBodyImageUrl ? (
            <section className="mb-8">
                <SectionTitle title="Ilustración de Cuerpo Completo" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                <img src={aesthetics.fullBodyImageUrl} alt={`Ilustración de cuerpo completo de ${identity.name}`} className={`w-full h-auto max-h-[70vh] object-contain rounded-md shadow-lg ${isGameTheme ? 'border-2 border-black dark:border-neutral-300 image-pixelated' : ''}`} />
            </section>
        ) : (
           (aesthetics.sheetLayout === 'poster' || aesthetics.sheetStyle === SheetTheme.Game) && 
           <section className="mb-8">
             <SectionTitle title="Ilustración de Cuerpo Completo" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
             {placeholderImage('Ilustración de Cuerpo Completo (Opcional)', true)}
           </section>
        )}


        <div
            className={`absolute bottom-3 right-4 text-[10px] pointer-events-none select-none font-mono opacity-50
                ${isDarkMode ? 'text-neutral-500' : 'text-neutral-400'}
                ${isGameTheme ? (isDarkMode ? 'text-amber-600' : 'text-amber-700') : ''}
            `}
            aria-hidden="true"
        >
            OCVerse Creator ✨
        </div>
      </Card>
    </div>
  );
};


const TabbedCharacterSheet: React.FC<CharacterSheetProps> = ({ character, sheetRef }) => {
  const [activeTab, setActiveTab] = useState('resumen');
  const { identity, baseAttributes, skills, psychologicalTraits, socialTraits, beliefs, priorities, narrative, aesthetics, optionalFeatures } = character;
  const displayThemeColor = getDisplayThemeColor(character);
  const isDarkMode = aesthetics.sheetStyle === SheetTheme.Dark;
  const isGameTheme = aesthetics.sheetStyle === SheetTheme.Game;

  const CSheetColors = {
    mainBg: isGameTheme ? (isDarkMode ? 'bg-neutral-800' : 'bg-[#f0e6d2]') : (isDarkMode ? 'bg-neutral-900' : 'bg-gray-50'),
    cardBg: isGameTheme ? (isDarkMode ? 'bg-neutral-800 text-neutral-50' : 'bg-[#f0e6d2] text-neutral-800') : (isDarkMode ? 'bg-neutral-800 text-neutral-100' : 'bg-white text-neutral-900'),
    tabActiveBg: isGameTheme ? (isDarkMode ? `${displayThemeColor}` : `${displayThemeColor}`) : (isDarkMode ? displayThemeColor : displayThemeColor),
    tabActiveText: isGameTheme ? (isDarkMode ? 'text-black' : 'text-white') : 'text-white',
    tabInactiveBg: isGameTheme ? (isDarkMode ? 'bg-neutral-700' : 'bg-neutral-300') : (isDarkMode ? 'bg-neutral-700' : 'bg-gray-200'),
    tabInactiveText: isGameTheme ? (isDarkMode ? 'text-neutral-300' : 'text-neutral-600') : (isDarkMode ? 'text-neutral-300' : 'text-neutral-600'),
    tabHoverBg: isGameTheme ? (isDarkMode ? 'bg-neutral-600' : 'bg-neutral-400') : (isDarkMode ? 'bg-neutral-600' : 'bg-gray-300'),
    narrativeParagraphBg: isGameTheme ? (isDarkMode ? 'bg-black/30' : 'bg-white/30') : (isDarkMode ? 'bg-neutral-700/60' : 'bg-neutral-100/80'),
    narrativeParagraphText: isDarkMode ? 'text-neutral-100' : 'text-neutral-800',
    placeholderText: isDarkMode ? 'text-neutral-500' : 'text-neutral-400',
    imagePlaceholderBg: isDarkMode ? 'bg-neutral-700' : 'bg-neutral-200',
    imagePlaceholderIcon: isDarkMode ? 'text-neutral-500' : 'text-neutral-400',
  };

  const getSpecializedSkill = (skillsData: SkillsData): string => {
    let specializedSkill = "N/A";
    let maxLevel = -1;
    for (const [key, level] of Object.entries(skillsData)) {
      if (level > maxLevel) {
        maxLevel = level;
        specializedSkill = SKILL_NAMES[key] || key;
      }
    }
    return specializedSkill;
  };

  const getTopSkillsForRadar = (skillsData: SkillsData, count: number = 6): { label: string; value: number }[] => {
    return Object.entries(skillsData)
      .map(([key, value]) => ({ label: SKILL_NAMES[key] || key, value }))
      .filter(skill => skill.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, count);
  };

  const topSkills = getTopSkillsForRadar(skills);
  const newNarrativeFields = ['equipmentSpecialArtifacts', 'healthStatus', 'phobiasFears', 'scarsDistinctiveMarks'] as const;


  const tabs = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'atributos', label: 'Atributos y Habilidades' },
    { id: 'psicologia', label: 'Psicología y Social' },
    { id: 'creencias', label: 'Creencias y Prioridades' },
    { id: 'narrativa', label: 'Narrativa Completa' },
    { id: 'extras', label: 'Habilidades Adic.' }, 
  ];

  const renderTabContent = () => {
    const psychCheckboxTraits = prepareBooleanTraitsForDisplay(psychologicalTraits, PSYCHOLOGICAL_TRAIT_CHECKBOXES);
    const socialCheckboxTraits = prepareBooleanTraitsForDisplay(socialTraits, SOCIAL_TRAIT_CHECKBOXES);
    const beliefsListColor = isDarkMode ? 'text-neutral-200' : 'text-neutral-700';
    const personalQuestionnaireData: Record<string, boolean> = {
        hasPartner: optionalFeatures.hasPartner,
        hasChildren: optionalFeatures.hasChildren,
        hasSiblings: optionalFeatures.hasSiblings,
        hasPets: optionalFeatures.hasPets,
        smokes: optionalFeatures.smokes,
        drinksAlcohol: optionalFeatures.drinksAlcohol,
        hasCommittedCrimes: optionalFeatures.hasCommittedCrimes,
    };


    switch (activeTab) {
      case 'resumen':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 md:p-6">
            <div className="md:col-span-1 space-y-4">
              {aesthetics.imageUrl ? (
                <img src={aesthetics.imageUrl} alt={identity.name} className={`w-full h-auto object-cover rounded-md shadow-lg ${isGameTheme ? 'border-2 border-black dark:border-neutral-300 image-pixelated' : ''}`} />
              ) : (
                 <div className={`w-full aspect-square rounded-lg flex items-center justify-center ${CSheetColors.imagePlaceholderIcon} ${CSheetColors.imagePlaceholderBg} border-2 border-dashed ${isDarkMode ? 'border-neutral-600' : 'border-neutral-300'} ${isGameTheme ? 'border-neutral-500' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
              )}
              {aesthetics.fullBodyImageUrl && (
                 <div className="mt-4">
                    <h3 className={`text-sm font-semibold mb-1 ${isGameTheme ? 'text-center' : ''}`} style={{color: displayThemeColor}}>Cuerpo Completo</h3>
                    <img src={aesthetics.fullBodyImageUrl} alt={`Cuerpo completo de ${identity.name}`} className={`w-full h-auto object-contain rounded-md shadow-lg ${isGameTheme ? 'border-2 border-black dark:border-neutral-300 image-pixelated' : ''} max-h-64`} />
                 </div>
              )}
            </div>
            <div className="md:col-span-2 space-y-3">
              <h2 className={`text-2xl font-bold ${isGameTheme ? 'drop-shadow-sm' : ''}`} style={{ color: displayThemeColor }}>{identity.name} {identity.nickname && <span className={`text-lg italic ${isDarkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>"{identity.nickname}"</span>}</h2>
              <p className={`${isDarkMode ? 'text-neutral-300' : 'text-neutral-700'} text-sm`}>
                <strong style={{color: displayThemeColor}}>Raza:</strong> {identity.race || 'N/A'} <br/>
                <strong style={{color: displayThemeColor}}>Clase:</strong> {identity.characterClass || 'N/A'} <br/>
                <strong style={{color: displayThemeColor}}>Rol Principal:</strong> {identity.rolePlayType || 'N/A'} <br/>
                <strong style={{color: displayThemeColor}}>Especialidad:</strong> {getSpecializedSkill(skills)}
              </p>
              {identity.characterTags && identity.characterTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                    {identity.characterTags.slice(0, 5).map(tag => <TagPillSheet key={tag} tag={tag} themeColor={displayThemeColor} isGameTheme={isGameTheme} isDarkMode={isDarkMode} />)}
                </div>
              )}
               {identity.languagesSpoken && identity.languagesSpoken.length > 0 && (
                 <StringListDisplay items={identity.languagesSpoken} title="Idiomas" themeColor={displayThemeColor} isDarkMode={isDarkMode} isGameTheme={isGameTheme} small />
                )}
                {identity.affiliations && identity.affiliations.length > 0 && (
                    <StringListDisplay items={identity.affiliations} title="Afiliaciones" themeColor={displayThemeColor} isDarkMode={isDarkMode} isGameTheme={isGameTheme} small />
                )}
              <p className={`${isDarkMode ? 'text-neutral-200' : 'text-neutral-600'} text-xs leading-relaxed italic ${isGameTheme ? 'max-h-24 overflow-y-auto custom-scrollbar-thin p-1 bg-black/10 dark:bg-white/10 rounded' : 'max-h-28 overflow-y-auto'}`}>
                {narrative.personality?.substring(0, 250) || narrative.backstory?.substring(0, 250) || "Sin descripción breve."}
                {(narrative.personality?.length > 250 || narrative.backstory?.length > 250) && '...'}
              </p>
              {topSkills.length > 0 && (
                <div className="mt-2">
                   <h3 className={`text-sm font-semibold mb-1 ${isGameTheme ? 'text-center' : ''}`} style={{color: displayThemeColor}}>Habilidades Destacadas</h3>
                   <RadarChart data={topSkills} themeColor={displayThemeColor} size={isGameTheme ? 220 : 250} isGameTheme={isGameTheme} isDarkMode={isDarkMode}/>
                </div>
              )}
            </div>
          </div>
        );
      case 'atributos':
        return (
          <div className="p-4 md:p-6 space-y-4">
            <SectionTitle title="Atributos Base y Físico" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-0">
              {Object.entries(BASE_ATTRIBUTE_NAMES_ES).map(([key, label]) => (
                  <AttributeDisplay key={key} label={label} value={baseAttributes[key as keyof typeof baseAttributes]} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme} small/>
              ))}
               {baseAttributes.weight && <AttributeDisplay label="Peso" value={baseAttributes.weight} isDarkMode={isDarkMode || isGameTheme} accentColor={displayThemeColor} isGameTheme={isGameTheme} small/>}
            </div>
            <div className="mt-3 space-y-2">
              <SliderDisplay label="Energía/Vitalidad" value={baseAttributes.energy} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Belleza/Atractivo" value={baseAttributes.beauty} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Estilo/Presencia" value={baseAttributes.style} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Higiene/Cuidado" value={baseAttributes.hygiene} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            </div>
            {Object.values(skills).some(val => val > 0) && (
              <div className="mt-4">
                <SectionTitle title="Listado Completo de Habilidades" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
                  {Object.entries(SKILL_NAMES).map(([key, label]) => (
                    skills[key] > 0 && <SliderDisplay key={key} label={label} value={skills[key]} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      case 'psicologia':
         return (
          <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <section>
              <SectionTitle title="Mente y Psicología" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
              <SliderDisplay label="Felicidad" value={psychologicalTraits.happiness} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Ansiedad" value={psychologicalTraits.anxiety} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Paciencia" value={psychologicalTraits.patience} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Pasión" value={psychologicalTraits.passion} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Humor" value={psychologicalTraits.humor} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              {Object.entries(BIPOLAR_SLIDER_LABELS)
                .filter(([key]) => key in psychologicalTraits)
                .map(([key, labelsData]) => (
                  <SliderDisplay key={key} label="" value={psychologicalTraits[key as keyof typeof psychologicalTraits] as number} minLabel={labelsData.min} maxLabel={labelsData.max} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              ))}
              <TraitListDisplay traits={psychCheckboxTraits} labels={PSYCHOLOGICAL_TRAIT_CHECKBOXES} titleKey="otherPsychological" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            </section>
            <section>
              <SectionTitle title="Rasgos Sociales" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
              <SliderDisplay label="Carisma Social" value={socialTraits.socialCharisma} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Empatía" value={socialTraits.empathy} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Generosidad" value={socialTraits.generosity} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Agresión" value={socialTraits.aggression} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              <SliderDisplay label="Libido" value={socialTraits.libido} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
               {Object.entries(BIPOLAR_SLIDER_LABELS)
                .filter(([key]) => key in socialTraits)
                .map(([key, labelsData]) => (
                  <SliderDisplay key={key} label="" value={socialTraits[key as keyof typeof socialTraits] as number} minLabel={labelsData.min} maxLabel={labelsData.max} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
              ))}
              <TraitListDisplay traits={socialCheckboxTraits} labels={SOCIAL_TRAIT_CHECKBOXES} titleKey="otherSocial" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
            </section>
          </div>
        );
      case 'creencias':
        return (
          <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <section>
                <SectionTitle title="Creencias" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
                 {Object.values(beliefs).some(v => v === true) ? (
                    <ul className={`space-y-1 pl-0.5 ${isGameTheme ? 'text-[10px]' : 'text-sm'}`}>
                    {Object.entries(BELIEF_NAMES).map(([key, label]) => (
                        beliefs[key] && (
                            <li key={key} className={`${beliefsListColor} flex items-center`}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1.5 flex-shrink-0 opacity-80" style={{color: displayThemeColor}} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                                {label}
                            </li>
                        )
                    ))}
                    </ul>
                ) : (
                    <p className={`italic ${CSheetColors.placeholderText} ${isGameTheme ? 'text-xs' : 'text-sm'}`}>Sin creencias destacadas.</p>
                )}
            </section>
            <section>
                <SectionTitle title="Prioridades" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
                 {Object.values(priorities).some(val => val > 0) ? (
                    Object.entries(PRIORITY_NAMES).map(([key, label]) => (
                        priorities[key] > 0 && <RatingDisplay key={key} label={label} value={priorities[key]} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                    ))
                  ) : (
                     <p className={`italic ${CSheetColors.placeholderText} ${isGameTheme ? 'text-xs' : 'text-sm'}`}>Sin prioridades destacadas.</p>
                  )}
            </section>
          </div>
        );
      case 'narrativa':
        return (
          <div className="p-4 md:p-6 space-y-5">
            {Object.values(narrative).some(val => val && val.length > 0) || newNarrativeFields.some(key => narrative[key] && narrative[key]!.length > 0) ? (
              <>
                {(Object.keys(narrative) as Array<keyof NarrativeData>).map(key => {
                  const title = NARRATIVE_SECTION_TITLES_ES[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                  const text = narrative[key];
                  if (!text || text.trim() === '') return null;
                  return (
                    <div key={key}>
                      <SectionTitle title={title} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
                      <p className={`${CSheetColors.narrativeParagraphText} whitespace-pre-wrap ${isGameTheme ? 'text-xs' : 'text-sm'} leading-relaxed ${CSheetColors.narrativeParagraphBg} p-3 rounded-md shadow-inner ${isGameTheme ? 'border border-neutral-600/50 dark:border-neutral-500/50' : ''}`}>
                        {text}
                      </p>
                    </div>
                  );
                })}
              </>
            ) : (
                 <div className="mt-2">
                    <SectionTitle title="Historia Narrativa" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
                    <p className={`italic ${CSheetColors.placeholderText} ${isGameTheme ? 'text-xs' : 'text-sm'}`}>Sin detalles narrativos proporcionados.</p>
                </div>
            )}
          </div>
        );
      case 'extras':
        return (
             <div className="p-4 md:p-6 space-y-5">
                <SectionTitle title="Habilidades Avanzadas y Detalles Personales" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
                <TraitListDisplay traits={personalQuestionnaireData} labels={OPTIONAL_FEATURES_QUESTIONNAIRE_LABELS} titleKey="personalQuestionnaire" themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme}/>
                {optionalFeatures.specialAbilities.length > 0 && (
                     <SpecialAbilitiesDisplay abilities={optionalFeatures.specialAbilities} themeColor={displayThemeColor} isDarkMode={isDarkMode || isGameTheme} isGameTheme={isGameTheme} small/>
                )}
                {optionalFeatures.specialAbilities.length === 0 && !Object.values(personalQuestionnaireData).some(v=>v) && (
                    <p className={`italic ${CSheetColors.placeholderText} ${isGameTheme ? 'text-xs' : 'text-sm'}`}>Sin características opcionales definidas.</p>
                )}
             </div>
        );
      default: return null;
    }
  };


  return (
    <div
        ref={sheetRef}
        className={`character-sheet-render-area p-0.5
            ${CSheetColors.mainBg}
            ${isGameTheme ? `font-mono tracking-tight` : ''}
        `}
        style={isGameTheme && (aesthetics.sheetLayout || 'poster') === 'poster' ? { backgroundImage: `url("${GameThemeSpecifics.bgPatternUrl}")` } : {}}
    >
      <Card
        darkMode={isDarkMode || isGameTheme}
        className={`w-full max-w-3xl mx-auto rounded-lg ${isGameTheme ? 'border-4' : 'shadow-xl'} ${CSheetColors.cardBg}`}
        style={{
            borderColor: isGameTheme ? displayThemeColor : undefined,
            borderWidth: isGameTheme ? '4px' : undefined,
            borderStyle: isGameTheme ? 'solid' : undefined,
            boxShadow: isGameTheme ? `0 0 15px ${displayThemeColor}50, 0 0 5px ${displayThemeColor}90 inset` : undefined,
        }}
      >
        <div className={`flex border-b ${isDarkMode ? 'border-neutral-700' : 'border-neutral-200'} ${isGameTheme ? 'border-neutral-600/70' : ''} overflow-x-auto custom-scrollbar-thin`}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2.5 px-4 text-xs sm:text-sm font-semibold whitespace-nowrap focus:outline-none transition-all duration-200 ease-in-out
                ${activeTab === tab.id
                  ? `${CSheetColors.tabActiveBg} ${CSheetColors.tabActiveText} ${isGameTheme ? 'shadow-inner' : 'shadow-sm'}`
                  : `${CSheetColors.tabInactiveBg} ${CSheetColors.tabInactiveText} hover:${CSheetColors.tabHoverBg}`
                }
                ${isGameTheme ? 'border-r border-neutral-600/50 dark:border-neutral-500/50' : ''}
              `}
              style={isGameTheme && activeTab === tab.id ? {textShadow: '1px 1px 0px #00000050'} : {}}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="min-h-[300px]">
            {renderTabContent()}
        </div>
        <div
            className={`absolute bottom-2 right-3 text-[9px] pointer-events-none select-none font-mono opacity-50
                ${isDarkMode ? 'text-neutral-500' : 'text-neutral-400'}
                ${isGameTheme ? (isDarkMode ? 'text-amber-600' : 'text-amber-700') : ''}
            `}
            aria-hidden="true"
        >
            OCVerse Creator ✨ Tabs
        </div>
      </Card>
    </div>
  );
};


export const CharacterSheet: React.FC<CharacterSheetProps> = ({ character, sheetRef }) => {
  const { aesthetics } = character;
  const sheetLayout = aesthetics.sheetLayout || 'poster'; // Fallback for robustness

  if (sheetLayout === 'tabs') {
    return <TabbedCharacterSheet character={character} sheetRef={sheetRef} />;
  }
  return <PosterCharacterSheet character={character} sheetRef={sheetRef} />;
};
