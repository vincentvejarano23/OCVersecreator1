
import React, { useState, useEffect } from 'react';
import {
  Character, FormStep, CharacterIdentity, CharacterBaseAttributes, SkillsData,
  PsychologicalTraitsData, SocialTraitsData, BeliefsData, PrioritiesData, NarrativeData, AestheticsData, SheetTheme, SheetLayout, CharacterOptionalFeatures, SpecialAbility
} from '../types';
import {
  FORM_STEP_TITLES, SKILL_NAMES, PSYCHOLOGICAL_TRAIT_CHECKBOXES, SOCIAL_TRAIT_CHECKBOXES,
  BELIEF_NAMES, PRIORITY_NAMES, BIPOLAR_SLIDER_LABELS,
  BASE_ATTRIBUTE_NAMES_ES, BASE_ATTRIBUTE_SLIDER_NAMES_ES, PSYCHological_TRAIT_SLIDER_NAMES_ES, SOCIAL_TRAIT_SLIDER_NAMES_ES,
  NARRATIVE_SECTION_TITLES_ES, MAX_STEPS, CalibrationCategory, POWER_CATEGORIES
} from '../constants';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Button } from './ui/Button';
import { Slider } from './ui/Slider';
import { Checkbox } from './ui/Checkbox';
import { Rating } from './ui/Rating';
import { Select } from './ui/Select';
import { ColorPicker } from './ui/ColorPicker';
import { RadioGroup } from './ui/RadioGroup'; 

interface CharacterFormProps {
  character: Character;
  setCharacter: React.Dispatch<React.SetStateAction<Character>>;
  currentStep: FormStep;
  onNextStep: () => void;
  onPrevStep: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  onDownload: () => void;
  onShare: () => void;
  onSaveCharacter: () => void;
  onOpenCalibrationModal: (category: CalibrationCategory) => void;
  onTakeScreenshot: () => void;
  isTakingScreenshot: boolean;
}

const FormSectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 border-b border-neutral-300 dark:border-neutral-700 pb-2 mb-4">
    {children}
  </h3>
);

export const CharacterForm: React.FC<CharacterFormProps> = ({
  character,
  setCharacter,
  currentStep,
  onNextStep,
  onPrevStep,
  isFirstStep,
  isLastStep,
  onDownload,
  onShare,
  onSaveCharacter,
  onOpenCalibrationModal,
  onTakeScreenshot,
  isTakingScreenshot,
}) => {
  const [characterTagsInput, setCharacterTagsInput] = useState<string>('');
  const [languagesInput, setLanguagesInput] = useState<string>('');
  const [affiliationsInput, setAffiliationsInput] = useState<string>('');

  useEffect(() => {
    if (currentStep === FormStep.Identity) {
      setCharacterTagsInput(character.identity.characterTags.join(', '));
      setLanguagesInput(character.identity.languagesSpoken.join(', '));
      setAffiliationsInput(character.identity.affiliations.join(', '));
    }
  }, [character.identity.characterTags, character.identity.languagesSpoken, character.identity.affiliations, currentStep]);


  const processCharacterTagsInput = () => {
    const newTagsArray = characterTagsInput.split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    if (JSON.stringify(newTagsArray) !== JSON.stringify(character.identity.characterTags)) {
      setCharacter(prev => ({
        ...prev,
        identity: { ...prev.identity, characterTags: newTagsArray },
      }));
    }
  };

  const processLanguagesInput = () => {
    const newLanguagesArray = languagesInput.split(',')
      .map(lang => lang.trim())
      .filter(lang => lang.length > 0);
    if (JSON.stringify(newLanguagesArray) !== JSON.stringify(character.identity.languagesSpoken)) {
      setCharacter(prev => ({
        ...prev,
        identity: { ...prev.identity, languagesSpoken: newLanguagesArray },
      }));
    }
  };

  const processAffiliationsInput = () => {
    const newAffiliationsArray = affiliationsInput.split(',')
      .map(aff => aff.trim())
      .filter(aff => aff.length > 0);
    if (JSON.stringify(newAffiliationsArray) !== JSON.stringify(character.identity.affiliations)) {
      setCharacter(prev => ({
        ...prev,
        identity: { ...prev.identity, affiliations: newAffiliationsArray },
      }));
    }
  };

  const handleIdentityChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCharacter(prev => {
      const newIdentity = { ...prev.identity };
      if (name === 'age') {
        newIdentity.age = value === '' ? undefined : parseInt(value, 10);
      } else if (!['characterTagsInput', 'languagesInput', 'affiliationsInput'].includes(name)) {
        (newIdentity as any)[name] = value;
      }
      return { ...prev, identity: newIdentity };
    });
  };

  const handleBaseAttributesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setCharacter(prev => ({
      ...prev,
      baseAttributes: {
        ...prev.baseAttributes,
        [name]: type === 'number' || type === 'range' ? parseInt(value, 10) || 0 : value,
      } as CharacterBaseAttributes,
    }));
  };

  const handleSkillChange = (skillName: string, level: number) => {
    setCharacter(prev => ({
      ...prev,
      skills: { ...prev.skills, [skillName]: level }
    }));
  };

  const handlePsychologicalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setCharacter(prev => ({
      ...prev,
      psychologicalTraits: {
        ...prev.psychologicalTraits,
        [name]: type === 'checkbox' ? checked : parseInt(value, 10),
      } as PsychologicalTraitsData,
    }));
  };

  const handleSocialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
     const { name, value, type, checked } = e.target;
    setCharacter(prev => ({
      ...prev,
      socialTraits: {
        ...prev.socialTraits,
        [name]: type === 'checkbox' ? checked : parseInt(value, 10),
      } as SocialTraitsData,
    }));
  };

  const handleBeliefChange = (beliefName: string,isChecked: boolean) => {
    setCharacter(prev => ({
      ...prev,
      beliefs: { ...prev.beliefs, [beliefName]: isChecked }
    }));
  };

  const handlePriorityChange = (priorityName: string, rating: number) => {
    setCharacter(prev => ({
      ...prev,
      priorities: { ...prev.priorities, [priorityName]: rating }
    }));
  };

  const handleNarrativeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCharacter(prev => ({ ...prev, narrative: { ...prev.narrative, [name]: value } }));
  };

  const handleAestheticsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCharacter(prev => ({ ...prev, aesthetics: { ...prev.aesthetics, [name]: value } as AestheticsData }));
  };

  const handlePersonalQuestionnaireChange = (questionKey: keyof Omit<CharacterOptionalFeatures, 'specialAbilities'>, value: boolean) => {
    setCharacter(prev => ({
      ...prev,
      optionalFeatures: {
        ...prev.optionalFeatures,
        [questionKey]: value,
      },
    }));
  };

  const handleAddSpecialAbility = () => {
    setCharacter(prev => ({
      ...prev,
      optionalFeatures: {
        ...prev.optionalFeatures,
        specialAbilities: [
          ...prev.optionalFeatures.specialAbilities,
          { id: Date.now().toString(), name: '', description: '', category: POWER_CATEGORIES[0], level: 50 }
        ],
      },
    }));
  };

  const handleSpecialAbilityChange = (id: string, field: keyof Omit<SpecialAbility, 'id'>, value: string | number) => {
    setCharacter(prev => ({
      ...prev,
      optionalFeatures: {
        ...prev.optionalFeatures,
        specialAbilities: prev.optionalFeatures.specialAbilities.map(ability =>
          ability.id === id ? { ...ability, [field]: field === 'level' ? Number(value) : value } : ability
        ),
      },
    }));
  };

  const handleRemoveSpecialAbility = (id: string) => {
    setCharacter(prev => ({
      ...prev,
      optionalFeatures: {
        ...prev.optionalFeatures,
        specialAbilities: prev.optionalFeatures.specialAbilities.filter(ability => ability.id !== id),
      },
    }));
  };

  const handleAestheticsImageUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof Pick<AestheticsData, 'imageUrl' | 'fullBodyImageUrl'>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setCharacter(prev => ({
          ...prev,
          aesthetics: { ...prev.aesthetics, [fieldName]: reader.result as string }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const sheetThemeOptions = [
    { value: SheetTheme.Light, label: 'Clara Moderna' },
    { value: SheetTheme.Dark, label: 'Oscura Moderna' },
    { value: SheetTheme.Game, label: 'Pixel/Juego Retro' },
  ];

  const sheetLayoutOptions = [
    { value: 'poster', label: 'Diseño Clásico (Afiche)' },
    { value: 'tabs', label: 'Diseño por Secciones (Pestañas)' },
  ];

  const characterVisibilityOptions = [
    { label: 'Público (Visible en galerías)', value: 'true' },
    { label: 'Privado (Solo para ti)', value: 'false' }
  ];

  const personalQuestions: Array<{ key: keyof Omit<CharacterOptionalFeatures, 'specialAbilities'>, label: string }> = [
    { key: 'hasPartner', label: '¿Tiene pareja?' },
    { key: 'hasChildren', label: '¿Tiene hijos/as?' },
    { key: 'hasSiblings', label: '¿Tiene hermanos/as?' },
    { key: 'hasPets', label: '¿Tiene mascotas?' },
    { key: 'smokes', label: '¿Fuma?' },
    { key: 'drinksAlcohol', label: '¿Bebe alcohol?' },
    { key: 'hasCommittedCrimes', label: '¿Ha cometido crímenes?' },
  ];

  const powerCategoryOptions = POWER_CATEGORIES.map(cat => ({ value: cat, label: cat }));


  const handleInternalNextStep = () => {
    if (currentStep === FormStep.Identity) {
      processCharacterTagsInput();
      processLanguagesInput();
      processAffiliationsInput();
    }
    onNextStep();
  };

  const handleInternalPrevStep = () => {
    if (currentStep === FormStep.Identity) {
      processCharacterTagsInput();
      processLanguagesInput();
      processAffiliationsInput();
    }
    onPrevStep();
  };


  const renderStepContent = () => {
    switch (currentStep) {
      case FormStep.Identity:
        return (
          <div className="space-y-5">
            <Input label="Nombre del Personaje" name="name" value={character.identity.name} onChange={handleIdentityChange} placeholder="Ej: Elara Luzdelprado" />
            <Input label="Apodo(s)" name="nickname" value={character.identity.nickname || ''} onChange={handleIdentityChange} placeholder="Ej: Eli, La Iluminada" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input label="Edad" name="age" type="number" value={character.identity.age === undefined ? '' : character.identity.age} onChange={handleIdentityChange} placeholder="Ej: 25" />
                <Input label="Género" name="gender" value={character.identity.gender || ''} onChange={handleIdentityChange} placeholder="Ej: Femenino, No binario" />
            </div>
            <Input label="Raza/Especie" name="race" value={character.identity.race} onChange={handleIdentityChange} placeholder="Ej: Alta Elfa, Constructo" />
            <Input label="Clase/Trabajo" name="characterClass" value={character.identity.characterClass} onChange={handleIdentityChange} placeholder="Ej: Hechicera, Mercader Estelar" />
            <Input label="Rol Principal (Ej: Tanque, DPS, Sanador)" name="rolePlayType" value={character.identity.rolePlayType || ''} onChange={handleIdentityChange} placeholder="Ej: Guerrero de primera línea, Mago de apoyo" />
            <Input
              label="Etiquetas del Personaje (separadas por comas)"
              name="characterTagsInput"
              value={characterTagsInput}
              onChange={(e) => setCharacterTagsInput(e.target.value)}
              onBlur={processCharacterTagsInput}
              placeholder="Ej: Fantasía, Magia, Heroico, Elfo"
            />
            <Input label="Idiomas que Habla (separados por comas)"
                name="languagesInput"
                value={languagesInput}
                onChange={(e) => setLanguagesInput(e.target.value)}
                onBlur={processLanguagesInput}
                placeholder="Ej: Común, Élfico, Dracónico"
            />
            <Input label="Afiliaciones / Facciones (separadas por comas)"
                name="affiliationsInput"
                value={affiliationsInput}
                onChange={(e) => setAffiliationsInput(e.target.value)}
                onBlur={processAffiliationsInput}
                placeholder="Ej: Gremio de Ladrones, Orden del Fénix"
            />
            <Input label="Alineación" name="alignment" value={character.identity.alignment || ''} onChange={handleIdentityChange} placeholder="Ej: Legal Bueno, Caótico Neutral" />
            <Input label="Lugar de Origen" name="originLocation" value={character.identity.originLocation || ''} onChange={handleIdentityChange} placeholder="Ej: Bosque Escondido, Neo-Tokyo" />
          </div>
        );
      case FormStep.BaseAttributes:
        return (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
              <p className="text-sm text-indigo-700 dark:text-indigo-300 mb-2 sm:mb-0">Define los atributos RPG (1-20) y rasgos físicos generales (0-100).</p>
              <Button onClick={() => onOpenCalibrationModal('baseAttributes')} variant="secondary" size="sm" className="ml-0 sm:ml-4 flex-shrink-0 self-start sm:self-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.692M9.75 3.104a3.75 3.75 0 10-7.5 0M9.75 3.104a3.75 3.75 0 117.5 0M9.75 3.104V1.5M3 13.25v2.5A2.25 2.25 0 005.25 18h13.5A2.25 2.25 0 0021 15.75v-2.5M3 13.25V12A2.25 2.25 0 015.25 9.75h13.5A2.25 2.25 0 0121 12v1.25M3 13.25a3.75 3.75 0 107.5 0M3 13.25a3.75 3.75 0 117.5 0m0 0V8.242c0-.961.646-1.636 1.774-1.897C13.252 6.16 14.17 5.25 15.75 5.25c1.241 0 2.37.604 3 1.5M16.5 13.25a3.75 3.75 0 10-7.5 0m7.5 0a3.75 3.75 0 11-7.5 0m0 0V8.242m0 5.008c-.18-.02-.36-.027-.539-.027c-.249 0-.495.018-.737.052M12 12c.18.02.36.027.539.027.249 0 .495-.018.737.052m0 0V8.242M12 12c-.18.02-.36-.027-.539-.027c-.249 0-.495.018-.737-.052M7.5 15.75c0 .363.023.722.067 1.076" />
                </svg>
                Calibrar con IA
              </Button>
            </div>
            <FormSectionTitle>Atributos Principales (RPG)</FormSectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              {(Object.keys(BASE_ATTRIBUTE_NAMES_ES) as Array<keyof typeof BASE_ATTRIBUTE_NAMES_ES>).map(attrKey => (
                <Input
                  key={attrKey}
                  label={BASE_ATTRIBUTE_NAMES_ES[attrKey]}
                  type="number"
                  name={attrKey}
                  value={character.baseAttributes[attrKey]}
                  onChange={handleBaseAttributesChange}
                  min="0" max="30"
                />
              ))}
            </div>
            <FormSectionTitle>Rasgos Físicos Generales</FormSectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              <Input label="Altura" name="height" value={character.baseAttributes.height || ''} onChange={handleBaseAttributesChange} placeholder="Ej: 1.75m, 6 pies 2 pulgadas" />
              <Input label="Peso" name="weight" value={character.baseAttributes.weight || ''} onChange={handleBaseAttributesChange} placeholder="Ej: 70kg, 150 lbs" />
            </div>
            {(Object.keys(BASE_ATTRIBUTE_SLIDER_NAMES_ES) as Array<keyof typeof BASE_ATTRIBUTE_SLIDER_NAMES_ES>).map(attrKey => (
                 <Slider
                    key={attrKey}
                    label={BASE_ATTRIBUTE_SLIDER_NAMES_ES[attrKey]}
                    name={attrKey}
                    value={character.baseAttributes[attrKey]}
                    onChange={handleBaseAttributesChange}
                    min={0} max={100}
                />
            ))}
          </div>
        );
      case FormStep.Skills:
        return (
          <div className="space-y-4">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Indica el nivel de habilidad de tu personaje en diversas áreas (0-100).</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              {Object.entries(SKILL_NAMES).map(([skillKey, skillLabel]) => (
                <Slider
                  key={skillKey}
                  label={skillLabel}
                  name={skillKey}
                  value={character.skills[skillKey] ?? 0}
                  onChange={(e) => handleSkillChange(skillKey, parseInt(e.target.value, 10))}
                  min={0} max={100}
                />
              ))}
            </div>
          </div>
        );
       case FormStep.PsychologicalTraits:
        return (
          <div className="space-y-5">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Define los rasgos mentales y psicológicos de tu personaje.</p>
            <FormSectionTitle>Sliders Psicológicos</FormSectionTitle>
            {(Object.keys(PSYCHological_TRAIT_SLIDER_NAMES_ES) as Array<keyof typeof PSYCHological_TRAIT_SLIDER_NAMES_ES>).map(key => (
              <Slider
                key={key}
                label={PSYCHological_TRAIT_SLIDER_NAMES_ES[key]}
                name={key}
                value={character.psychologicalTraits[key] as number}
                onChange={handlePsychologicalChange} />
            ))}
            <FormSectionTitle>Escalas Psicológicas (Bipolares)</FormSectionTitle>
            {Object.entries(BIPOLAR_SLIDER_LABELS)
              .filter(([key]) => key in character.psychologicalTraits)
              .map(([key, labels]) => (
              <Slider key={key} label="" name={key} value={character.psychologicalTraits[key as keyof PsychologicalTraitsData] as number} onChange={handlePsychologicalChange} minLabel={labels.min} maxLabel={labels.max} />
            ))}
            <FormSectionTitle>Otros Rasgos Psicológicos</FormSectionTitle>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Object.entries(PSYCHOLOGICAL_TRAIT_CHECKBOXES).map(([key, label]) => (
                <Checkbox key={key} label={label} name={key} checked={character.psychologicalTraits[key as keyof PsychologicalTraitsData] as boolean} onChange={handlePsychologicalChange} />
              ))}
            </div>
          </div>
        );
      case FormStep.SocialTraits:
        return (
          <div className="space-y-5">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Describe cómo interactúa tu personaje con otros.</p>
            <FormSectionTitle>Sliders Sociales</FormSectionTitle>
            {(Object.keys(SOCIAL_TRAIT_SLIDER_NAMES_ES) as Array<keyof typeof SOCIAL_TRAIT_SLIDER_NAMES_ES>).map(key => (
               <Slider
                key={key}
                label={SOCIAL_TRAIT_SLIDER_NAMES_ES[key]}
                name={key}
                value={character.socialTraits[key] as number}
                onChange={handleSocialChange} />
            ))}
            <FormSectionTitle>Escalas Sociales (Bipolares)</FormSectionTitle>
             {Object.entries(BIPOLAR_SLIDER_LABELS)
              .filter(([key]) => key in character.socialTraits)
              .map(([key, labels]) => (
              <Slider key={key} label="" name={key} value={character.socialTraits[key as keyof SocialTraitsData] as number} onChange={handleSocialChange} minLabel={labels.min} maxLabel={labels.max} />
            ))}
            <FormSectionTitle>Otros Rasgos Sociales</FormSectionTitle>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Object.entries(SOCIAL_TRAIT_CHECKBOXES).map(([key, label]) => (
                <Checkbox key={key} label={label} name={key} checked={character.socialTraits[key as keyof SocialTraitsData] as boolean} onChange={handleSocialChange} />
              ))}
            </div>
          </div>
        );
      case FormStep.BeliefsPriorities:
        return (
          <div className="space-y-6">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">¿En qué cree tu personaje y qué valora más?</p>
            <div className="space-y-3">
              <FormSectionTitle>Creencias</FormSectionTitle>
              {Object.entries(BELIEF_NAMES).map(([key, label]) => (
                <Checkbox key={key} label={label} name={key} checked={character.beliefs[key] || false} onChange={(e) => handleBeliefChange(key, e.target.checked)} />
              ))}
            </div>
            <div className="space-y-3">
               <FormSectionTitle>Prioridades (1=Baja, 5=Alta)</FormSectionTitle>
              {Object.entries(PRIORITY_NAMES).map(([key, label]) => (
                <Rating key={key} label={label} name={key} value={character.priorities[key] || 3} onChange={(value) => handlePriorityChange(key,value)} />
              ))}
            </div>
          </div>
        );
      case FormStep.Narrative:
        return (
          <div className="space-y-5">
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.personality} name="personality" value={character.narrative.personality} onChange={handleNarrativeChange} placeholder="Describe los rasgos de personalidad, peculiaridades y gestos..." rows={5} />
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.backstory} name="backstory" value={character.narrative.backstory} onChange={handleNarrativeChange} placeholder="Detalla la historia, eventos significativos y origen..." rows={5}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.motivations} name="motivations" value={character.narrative.motivations} onChange={handleNarrativeChange} placeholder="¿Qué impulsa a tu personaje?" rows={3}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.goalsShortTerm} name="goalsShortTerm" value={character.narrative.goalsShortTerm} onChange={handleNarrativeChange} placeholder="Metas inmediatas o próximas." rows={3}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.goalsLongTerm} name="goalsLongTerm" value={character.narrative.goalsLongTerm} onChange={handleNarrativeChange} placeholder="Grandes ambiciones o propósitos de vida." rows={3}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.internalConflicts} name="internalConflicts" value={character.narrative.internalConflicts} onChange={handleNarrativeChange} placeholder="Dilemas morales, miedos..." rows={4}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.externalConflicts} name="externalConflicts" value={character.narrative.externalConflicts} onChange={handleNarrativeChange} placeholder="Enemigos, desafíos, obstáculos..." rows={4}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.importantRelationships} name="importantRelationships" value={character.narrative.importantRelationships} onChange={handleNarrativeChange} placeholder="Aliados, enemigos, familia, mentor, etc." rows={4}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.equipmentSpecialArtifacts} name="equipmentSpecialArtifacts" value={character.narrative.equipmentSpecialArtifacts || ''} onChange={handleNarrativeChange} placeholder="Armas, armaduras, objetos mágicos u tecnológicos importantes." rows={3}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.healthStatus} name="healthStatus" value={character.narrative.healthStatus || ''} onChange={handleNarrativeChange} placeholder="Condiciones médicas, maldiciones, adicciones, etc." rows={3}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.phobiasFears} name="phobiasFears" value={character.narrative.phobiasFears || ''} onChange={handleNarrativeChange} placeholder="Miedos irracionales o traumas." rows={3}/>
            <Textarea label={NARRATIVE_SECTION_TITLES_ES.scarsDistinctiveMarks} name="scarsDistinctiveMarks" value={character.narrative.scarsDistinctiveMarks || ''} onChange={handleNarrativeChange} placeholder="Cicatrices, tatuajes, marcas de nacimiento únicas." rows={3}/>
          </div>
        );
      case FormStep.OptionalFeatures:
        return (
          <div className="space-y-6">
            <FormSectionTitle>Cuestionario Personal</FormSectionTitle>
            {personalQuestions.map(pq => (
              <RadioGroup
                key={pq.key}
                label={pq.label}
                name={pq.key}
                options={[{ label: 'Sí', value: 'true' }, { label: 'No', value: 'false' }]}
                selectedValue={character.optionalFeatures[pq.key].toString()}
                onChange={(value) => handlePersonalQuestionnaireChange(pq.key, value === 'true')}
              />
            ))}

            <FormSectionTitle>Poderes o Habilidades Especiales</FormSectionTitle>
            {character.optionalFeatures.specialAbilities.map((ability, index) => (
              <div key={ability.id} className="p-4 border border-neutral-300 dark:border-neutral-600 rounded-lg space-y-3 mb-3 relative">
                <Button
                  onClick={() => handleRemoveSpecialAbility(ability.id)}
                  variant="danger"
                  size="sm"
                  isIconOnly
                  className="absolute top-2 right-2 !p-1.5"
                  aria-label="Eliminar habilidad"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Button>
                <Input
                  label={`Nombre del Poder #${index + 1}`}
                  value={ability.name}
                  onChange={(e) => handleSpecialAbilityChange(ability.id, 'name', e.target.value)}
                  placeholder="Ej: Superfuerza, Telepatía"
                />
                <Textarea
                  label="Descripción del Poder"
                  value={ability.description || ''}
                  onChange={(e) => handleSpecialAbilityChange(ability.id, 'description', e.target.value)}
                  placeholder="Breve explicación de cómo funciona o qué efectos tiene."
                  rows={2}
                />
                <Select
                  label="Categoría"
                  options={powerCategoryOptions}
                  value={ability.category}
                  onChange={(e) => handleSpecialAbilityChange(ability.id, 'category', e.target.value)}
                />
                <Slider
                  label="Nivel de Dominio"
                  value={ability.level}
                  onChange={(e) => handleSpecialAbilityChange(ability.id, 'level', parseInt(e.target.value, 10))}
                  min={0} max={100}
                />
              </div>
            ))}
            <Button onClick={handleAddSpecialAbility} variant="secondary" size="md" className="w-full">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              Añadir Poder o Habilidad
            </Button>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Define las capacidades únicas de tu personaje. Puedes añadir múltiples poderes, asignarles una categoría y un nivel de dominio.
            </p>
          </div>
        );
      case FormStep.Aesthetics:
         return (
          <div className="space-y-6">
            <div>
              <label htmlFor="imageUrl" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Retrato/Ilustración del Personaje (Principal)</label>
              <Input type="file" id="imageUrl" name="imageUrl" accept="image/*" onChange={(e) => handleAestheticsImageUpload(e, 'imageUrl')} className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-800/50 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-700"/>
              {character.aesthetics.imageUrl && <p className="mt-2 text-xs text-green-600 dark:text-green-400">Imagen principal seleccionada. Vista previa actualizada.</p>}
              <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">Sube una imagen para el retrato principal (JPG, PNG, GIF, WebP. Máx 2MB).</p>
            </div>
             <div>
              <label htmlFor="fullBodyImageUrl" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Ilustración de Cuerpo Completo (Opcional)</label>
              <Input type="file" id="fullBodyImageUrl" name="fullBodyImageUrl" accept="image/*" onChange={(e) => handleAestheticsImageUpload(e, 'fullBodyImageUrl')} className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-800/50 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-700"/>
              {character.aesthetics.fullBodyImageUrl && <p className="mt-2 text-xs text-green-600 dark:text-green-400">Imagen de cuerpo completo seleccionada. Vista previa actualizada.</p>}
              <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">Sube una imagen que muestre el diseño completo de tu personaje (JPG, PNG, GIF, WebP. Máx 2MB).</p>
            </div>
            <ColorPicker label="Color Temático del Personaje" name="themeColor" value={character.aesthetics.themeColor} onChange={handleAestheticsChange} />
            <Select label="Estilo Visual de Ficha (Tema)" name="sheetStyle" value={character.aesthetics.sheetStyle} onChange={handleAestheticsChange} options={sheetThemeOptions} />
            <Select label="Diseño de Ficha (Layout)" name="sheetLayout" value={character.aesthetics.sheetLayout} onChange={handleAestheticsChange} options={sheetLayoutOptions} />
            <RadioGroup
                label="Visibilidad del Personaje"
                name="isPublic"
                options={characterVisibilityOptions}
                selectedValue={character.isPublic.toString()}
                onChange={(value) => setCharacter(prev => ({ ...prev, isPublic: value === 'true' }))}
            />
          </div>
        );
      case FormStep.Review:
        return (
           <div className="text-center py-6 space-y-4">
            <h3 className="text-2xl font-semibold text-neutral-800 dark:text-neutral-100 mb-2">¡Todo Listo!</h3>
            <p className="text-neutral-600 dark:text-neutral-300 mb-4 max-w-md mx-auto">Revisa la ficha de tu personaje a la derecha. Si todo está perfecto, puedes descargarla, guardarla o compartirla. Usa "Anterior" para editar.</p>
            <div className="flex justify-center w-full mb-3">
              <Button onClick={onDownload} variant="primary" size="lg" className="w-full sm:w-auto transform hover:scale-105">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Descargar Ficha PDF
              </Button>
            </div>
             <div className="flex justify-center w-full">
                <Button onClick={onTakeScreenshot} variant="secondary" size="lg" className="w-full sm:w-auto transform hover:scale-105" disabled={isTakingScreenshot}>
                    {isTakingScreenshot ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-2.5 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Capturando...
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline mr-2" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4V5h12v10zM9 8a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zM7 13a1 1 0 000-2H5a1 1 0 100 2h2z" />
                                <path d="M11 5a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1zM8 7a1 1 0 00-1-1H5a1 1 0 100 2h2a1 1 0 001-1zM11 13a1 1 0 110-2h2a1 1 0 110 2h-2z" />
                            </svg>
                            Tomar Captura (PNG)
                        </>
                    )}
                </Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const currentTitle = FORM_STEP_TITLES[currentStep] || "Crear Personaje";

  return (
    <div className="bg-white dark:bg-neutral-800 p-5 md:p-6 rounded-xl shadow-xl h-full flex flex-col max-h-[calc(100vh-8rem)]">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-indigo-700 dark:text-indigo-400">{currentTitle}</h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Paso {currentStep} de {MAX_STEPS}</p>
      </div>

      <div className="flex-grow overflow-y-auto pr-3 -mr-3 custom-scrollbar pb-4">
        {renderStepContent()}
      </div>

      <div className="mt-auto pt-5 border-t border-neutral-200 dark:border-neutral-700">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <Button onClick={handleInternalPrevStep} disabled={isFirstStep} variant="secondary" size="md" className="w-full sm:w-auto order-1 sm:order-none">
            Anterior
          </Button>

          <div className="flex flex-row items-center gap-3 w-full sm:w-auto order-last sm:order-none">
            {currentStep === FormStep.Review ? (
             <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                <Button onClick={onSaveCharacter} variant="secondary" size="md" className="w-full sm:flex-grow">
                    <span className="flex items-center justify-center whitespace-nowrap">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                        </svg>
                        Guardar Personaje
                    </span>
                </Button>
                <Button onClick={onShare} variant="secondary" size="md" className="w-full sm:flex-grow">
                     <span className="flex items-center justify-center whitespace-nowrap">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6.001l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.367a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                        </svg>
                        Compartir
                    </span>
                </Button>
             </div>
            ) : (
              <Button onClick={handleInternalNextStep} variant="primary" size="md" className="w-full sm:w-auto">
                Siguiente
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
