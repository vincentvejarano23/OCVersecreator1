import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { CharacterForm } from '../components/CharacterForm';
import { CharacterSheet } from '../components/CharacterSheet';
import {
  Character, FormStep, DEFAULT_CHARACTER, SheetTheme, SheetLayout, SpecialAbility,
  CalibratedAttributes,
  DEFAULT_CHARACTER_IDENTITY, DEFAULT_CHARACTER_BASE_ATTRIBUTES,
  DEFAULT_SKILLS, DEFAULT_PSYCHOLOGICAL_TRAITS, DEFAULT_SOCIAL_TRAITS,
  DEFAULT_BELIEFS, DEFAULT_PRIORITIES, DEFAULT_NARRATIVE, DEFAULT_AESTHETICS,
  DEFAULT_CHARACTER_OPTIONAL_FEATURES,
  CharacterBaseAttributes, CharacterIdentity, AestheticsData, NarrativeData, CharacterOptionalFeatures,
  PartialCharacterRecursive, World 
} from '../types';
import {
  MAX_STEPS, CalibrationCategory, PATHS, POWER_CATEGORIES,
  SKILL_NAMES, PSYCHOLOGICAL_TRAIT_CHECKBOXES, SOCIAL_TRAIT_CHECKBOXES,
  BELIEF_NAMES, PRIORITY_NAMES, LOCAL_STORAGE_SAVED_CHARACTERS_KEY,
  PREDEFINED_WORLDS, LOCAL_STORAGE_USER_WORLDS_KEY, CLASS_THEME_COLORS, FALLBACK_THEME_COLOR, DEFAULT_THEME_COLOR
} from '../constants';
import { Button } from '../components/ui/Button';
import { AiCalibrationModal } from '../components/AiCalibrationModal';
import { AiChatWidget } from '../components/AiChatWidget';
import { ShareLinkModal } from '../components/ui/ShareLinkModal';
import { SocialShareModal } from '../components/ui/SocialShareModal';
import { Toast } from '../components/ui/Toast';

declare var html2canvas: any;
declare global {
  interface Window {
    jspdf: any;
  }
}

const getAiClient = () => {
  try {
    const apiKey = typeof process !== 'undefined' && process.env ? process.env.API_KEY : undefined;
    if (!apiKey) {
      throw new Error("API key is not available.");
    }
    return new GoogleGenAI({ apiKey });
  } catch (e) {
    console.error("AI Initialization Error:", e);
    return null;
  }
};

const getRandomElement = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomHexColor = (): string => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');

const sanitizePartialCharacterUpdate = (
  partialData: PartialCharacterRecursive,
  currentCharacter: Character
): PartialCharacterRecursive => {
  const sanitizedUpdate: PartialCharacterRecursive = JSON.parse(JSON.stringify(partialData));

  if (sanitizedUpdate.identity) {
    const ident = sanitizedUpdate.identity as Partial<CharacterIdentity>;
    Object.keys(ident).forEach(key => {
      const k = key as keyof CharacterIdentity;
      if (k === 'age') {
        const ageVal = Number((ident as any)[k]);
        (ident as any)[k] = isNaN(ageVal) ? currentCharacter.identity.age : Math.max(0, Math.floor(ageVal));
      } else if (typeof (DEFAULT_CHARACTER_IDENTITY as any)[k] === 'string') {
        if (typeof (ident as any)[k] !== 'string') {
          (ident as any)[k] = String((ident as any)[k] ?? '');
        }
      } else if (['characterTags', 'languagesSpoken', 'affiliations'].includes(k)) {
        if (Array.isArray((ident as any)[k])) {
            (ident as any)[k] = ((ident as any)[k] as any[]).map(String).filter(tag => tag.trim() !== '');
        } else if (typeof (ident as any)[k] === 'string') {
            (ident as any)[k] = ((ident as any)[k] as string).split(',').map(tag => tag.trim()).filter(tag => tag.trim() !== '');
        } else {
            (ident as any)[k] = currentCharacter.identity[k] || [];
        }
      }
    });
  }

  if (sanitizedUpdate.baseAttributes) {
    const attrs = sanitizedUpdate.baseAttributes as Partial<CharacterBaseAttributes>;
    Object.keys(attrs).forEach(key => {
      const k = key as keyof CharacterBaseAttributes;
      const aiValue = (attrs as any)[k];
      let numValue = Number(aiValue);

      if (isNaN(numValue) && typeof DEFAULT_CHARACTER_BASE_ATTRIBUTES[k] === 'number') {
        (attrs as any)[k] = currentCharacter.baseAttributes[k]; 
        return;
      }

      if (['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'].includes(k)) {
        (attrs as any)[k] = Math.max(1, Math.min(20, numValue));
      } else if (['energy', 'beauty', 'style', 'hygiene'].includes(k)) {
        (attrs as any)[k] = Math.max(0, Math.min(100, numValue));
      } else if (['height', 'weight'].includes(k)) {
        (attrs as any)[k] = String(aiValue || currentCharacter.baseAttributes[k]); 
      }
    });
  }

  if (sanitizedUpdate.skills) {
    const sk = sanitizedUpdate.skills as Partial<typeof DEFAULT_SKILLS>;
    Object.keys(DEFAULT_SKILLS).forEach(key => { 
        if(key in sk) { 
            const val = Number((sk as any)[key]);
            (sk as any)[key] = isNaN(val) ? currentCharacter.skills[key] ?? DEFAULT_SKILLS[key] : Math.max(0, Math.min(100, val));
        }
    });
  }
  
  if (sanitizedUpdate.psychologicalTraits) {
    const psych = sanitizedUpdate.psychologicalTraits as Partial<typeof DEFAULT_PSYCHOLOGICAL_TRAITS>;
    Object.keys(DEFAULT_PSYCHOLOGICAL_TRAITS).forEach(key => {
        const k = key as keyof typeof DEFAULT_PSYCHOLOGICAL_TRAITS;
        if (k in psych) {
            if (typeof DEFAULT_PSYCHOLOGICAL_TRAITS[k] === 'number') {
                const val = Number((psych as any)[k]);
                (psych as any)[k] = isNaN(val) ? currentCharacter.psychologicalTraits[k] : Math.max(0, Math.min(100, val));
            } else if (typeof DEFAULT_PSYCHOLOGICAL_TRAITS[k] === 'boolean') {
                 (psych as any)[k] = Boolean((psych as any)[k]);
            }
        }
    });
  }

   if (sanitizedUpdate.narrative) {
    const narr = sanitizedUpdate.narrative as Partial<NarrativeData>;
    Object.keys(DEFAULT_NARRATIVE).forEach(key => {
      const k = key as keyof NarrativeData;
      if (k in narr && typeof (narr as any)[k] !== 'string') {
         (narr as any)[k] = String((narr as any)[k] ?? currentCharacter.narrative[k]);
      }
    });
  }

  if (sanitizedUpdate.aesthetics) {
    const aest = sanitizedUpdate.aesthetics as Partial<AestheticsData>;
    if (aest.hasOwnProperty('themeColor')) {
        if (typeof aest.themeColor !== 'string' || !/^#[0-9A-F]{6}$/i.test(aest.themeColor)) {
            aest.themeColor = currentCharacter.aesthetics.themeColor;
        }
    }
    if (aest.hasOwnProperty('sheetStyle')) {
        if (!Object.values(SheetTheme).includes(aest.sheetStyle as SheetTheme)) {
           aest.sheetStyle = currentCharacter.aesthetics.sheetStyle;
        }
    }
    if (aest.hasOwnProperty('sheetLayout')) {
        if (!['poster', 'tabs'].includes(aest.sheetLayout as SheetLayout)) {
            aest.sheetLayout = currentCharacter.aesthetics.sheetLayout;
        }
    }
    if (aest.hasOwnProperty('fullBodyImagePrompt') && typeof aest.fullBodyImagePrompt !== 'string') {
        aest.fullBodyImagePrompt = String(aest.fullBodyImagePrompt || '');
    }
     if (aest.hasOwnProperty('fullBodyImageUrl') && typeof aest.fullBodyImageUrl !== 'string') {
        aest.fullBodyImageUrl = undefined; // Or handle as string if that's the intent
    }
  }

  if (sanitizedUpdate.optionalFeatures) {
    const optFeat = sanitizedUpdate.optionalFeatures as Partial<CharacterOptionalFeatures>;
    Object.keys(DEFAULT_CHARACTER_OPTIONAL_FEATURES).forEach(key => {
      const k = key as keyof CharacterOptionalFeatures;
      if (optFeat.hasOwnProperty(k)) {
        if (k === 'specialAbilities') {
          if (Array.isArray(optFeat.specialAbilities)) {
            optFeat.specialAbilities = optFeat.specialAbilities.map((ab: any, index: number) => ({
              id: ab.id || `${Date.now()}-ai-${index}`,
              name: String(ab.name || 'Habilidad Desconocida').trim(),
              description: String(ab.description || '').trim(), 
              category: POWER_CATEGORIES.includes(String(ab.category)) ? String(ab.category) : POWER_CATEGORIES[POWER_CATEGORIES.length - 1],
              level: Math.max(0, Math.min(100, Number(ab.level === undefined ? 50 : ab.level))),
            })).filter(ab => ab.name !== '');
          } else {
            optFeat.specialAbilities = currentCharacter.optionalFeatures.specialAbilities; 
          }
        } else if (typeof (DEFAULT_CHARACTER_OPTIONAL_FEATURES as any)[k] === 'boolean') {
          (optFeat as any)[k] = Boolean((optFeat as any)[k]);
        }
      }
    });
  }

  if (sanitizedUpdate.hasOwnProperty('isPublic') && typeof sanitizedUpdate.isPublic !== 'boolean') {
    sanitizedUpdate.isPublic = Boolean(sanitizedUpdate.isPublic);
  }

  return sanitizedUpdate;
};


export const CreatorPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [character, setCharacter] = useState<Character>(DEFAULT_CHARACTER);
  const [worldId, setWorldId] = useState<string | null>(null);
  const [worldName, setWorldName] = useState<string>('Mundo Desconocido');
  const [currentStep, setCurrentStep] = useState<FormStep>(FormStep.Identity);
  const sheetRef = useRef<HTMLDivElement>(null);
  
  const [isCalibrationModalOpen, setIsCalibrationModalOpen] = useState(false);
  const [calibrationCategory, setCalibrationCategory] = useState<CalibrationCategory | null>(null);
  const [isChatWidgetOpen, setIsChatWidgetOpen] = useState(false);
  const [isOneShotAiGenerating, setIsOneShotAiGenerating] = useState(false);
  const [isChatAiImageGenerating, setIsChatAiImageGenerating] = useState(false);
  const [isShareLinkModalOpen, setIsShareLinkModalOpen] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [isSocialShareModalOpen, setIsSocialShareModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('info');
  const [isTakingScreenshot, setIsTakingScreenshot] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage(message);
    setToastType(type);
  };

 useEffect(() => {
    const routeState = location.state as { worldId?: string; characterToLoad?: Character };
    let needsStateClear = false; 

    if (routeState?.characterToLoad) {
      let charToLoad = routeState.characterToLoad;
      const charWorldId = charToLoad.worldId || ''; 

      charToLoad = { 
        ...DEFAULT_CHARACTER,
        ...charToLoad,
        id: charToLoad.id || `char-load-${Date.now()}`, 
        worldId: charWorldId,
        identity: {...DEFAULT_CHARACTER_IDENTITY, ...charToLoad.identity, characterTags: charToLoad.identity.characterTags || [], languagesSpoken: charToLoad.identity.languagesSpoken || [], affiliations: charToLoad.identity.affiliations || [] },
        baseAttributes: {...DEFAULT_CHARACTER_BASE_ATTRIBUTES, ...charToLoad.baseAttributes},
        skills: {...DEFAULT_SKILLS, ...charToLoad.skills},
        psychologicalTraits: {...DEFAULT_PSYCHOLOGICAL_TRAITS, ...charToLoad.psychologicalTraits},
        socialTraits: {...DEFAULT_SOCIAL_TRAITS, ...charToLoad.socialTraits},
        beliefs: {...DEFAULT_BELIEFS, ...charToLoad.beliefs},
        priorities: {...DEFAULT_PRIORITIES, ...charToLoad.priorities},
        narrative: {...DEFAULT_NARRATIVE, ...charToLoad.narrative},
        aesthetics: {...DEFAULT_AESTHETICS, ...charToLoad.aesthetics},
        optionalFeatures: { ...DEFAULT_CHARACTER_OPTIONAL_FEATURES, ...charToLoad.optionalFeatures, specialAbilities: (charToLoad.optionalFeatures?.specialAbilities || []).map((ab, idx) => ({ id: (ab as SpecialAbility).id || `${Date.now()}-loaded-${idx}`, name: (ab as SpecialAbility).name || '', description: (ab as SpecialAbility).description || '', category: (ab as SpecialAbility).category || POWER_CATEGORIES[0], level: (ab as SpecialAbility).level || 0 })) },
        artGallery: charToLoad.artGallery || [],
        comics: charToLoad.comics || [],
        isPublic: typeof charToLoad.isPublic === 'boolean' ? charToLoad.isPublic : DEFAULT_CHARACTER.isPublic,
      };
      setCharacter(charToLoad);
      setWorldId(charToLoad.worldId); 
      setCurrentStep(FormStep.Identity); 
      showToast(`Personaje "${charToLoad.identity.name}" cargado para edición.`, 'info');
      needsStateClear = true;
    } else if (routeState?.worldId) {
      setWorldId(routeState.worldId); 
      setCharacter({ ...DEFAULT_CHARACTER, id: `char-${Date.now()}`, worldId: routeState.worldId, artGallery: [], comics: [] });
      setCurrentStep(FormStep.Identity);
      needsStateClear = true;
    } else {
      if (!worldId) { 
        showToast("Por favor, selecciona o crea un mundo primero.", "info");
        navigate(PATHS.WORLD_SELECTION, { replace: true });
        return; 
      }
    }

    if (needsStateClear) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, worldId, navigate]); 


  useEffect(() => {
    if (worldId) {
        let foundWorld = PREDEFINED_WORLDS.find(w => w.id === worldId);
        if (!foundWorld) {
            const userWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
            if (userWorldsRaw) {
                try {
                    foundWorld = (JSON.parse(userWorldsRaw) as World[]).find(w => w.id === worldId);
                } catch (e) {
                    console.error("Error parsing user worlds for name fetching:", e);
                }
            }
        }
        if (foundWorld) {
            setWorldName(foundWorld.name);
        } else {
            setWorldName('Mundo Desconocido');
            if (character && character.worldId === worldId && character.id) { 
                 showToast(`Advertencia: El mundo "${worldId}" asociado a "${character.identity.name}" no se encontró.`, "error");
            }
        }
    } else {
        setWorldName('Mundo Desconocido'); 
    }
  }, [worldId, character]);


  const handleNextStep = useCallback(() => {
    setCurrentStep(prev => (prev < MAX_STEPS ? prev + 1 : prev) as FormStep);
  }, []);

  const handlePrevStep = useCallback(() => {
    setCurrentStep(prev => (prev > 1 ? prev - 1 : prev) as FormStep);
  }, []);

  const handleDownloadSheet = useCallback(() => {
    if (typeof html2canvas === 'undefined') {
      showToast("Error: html2canvas no está cargada.", "error");
      return;
    }
    if (typeof window.jspdf === 'undefined' || typeof window.jspdf.jsPDF === 'undefined') {
      showToast("Error: jsPDF no está cargada.", "error");
      return;
    }

    if (sheetRef.current && sheetRef.current.children[0]) {
      const targetElement = sheetRef.current.children[0] as HTMLElement;
      const captureWidthPx = 794;
      const originalInlineStyle = targetElement.style.cssText;

      targetElement.style.width = `${captureWidthPx}px`;
      targetElement.style.margin = '0';

      const html2canvasOptions = {
        scale: window.devicePixelRatio * 2,
        useCORS: true, backgroundColor: null, logging: false,
        width: captureWidthPx, windowWidth: captureWidthPx, scrollX: 0, scrollY: 0, letterRendering: true,
      };

      html2canvas(targetElement, html2canvasOptions)
        .then((canvas: HTMLCanvasElement) => {
          const { jsPDF } = window.jspdf;
          const canvasScaledWidth = canvas.width;
          const canvasScaledHeight = canvas.height;

          const pointsPerPixel = 72 / (96 * html2canvasOptions.scale);
          const pdfPageWidth = canvasScaledWidth * pointsPerPixel;
          const pdfPageHeight = canvasScaledHeight * pointsPerPixel;

          const orientation = pdfPageWidth > pdfPageHeight ? 'l' : 'p';
          const pdf = new jsPDF({ orientation: orientation, unit: 'pt', format: [pdfPageWidth, pdfPageHeight] });
          const imgData = canvas.toDataURL('image/png', 1.0);
          pdf.addImage(imgData, 'PNG', 0, 0, pdfPageWidth, pdfPageHeight);
          const fileName = `${character.identity.name?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'personaje'}_ficha_ocverse.pdf`;
          pdf.save(fileName);
          showToast("Ficha descargada como PDF.", "success");
        }).catch((err: any) => {
          console.error("Error al generar el PDF:", err);
          showToast(`Error al generar PDF: ${err.message}`, "error");
        }).finally(() => {
          targetElement.style.cssText = originalInlineStyle;
        });
    } else {
      showToast("Error: No se encontró el área de la ficha para PDF.", "error");
    }
  }, [character]);

  const handleShareSheet = useCallback(() => {
    setIsSocialShareModalOpen(true);
  }, []);

  const handleSaveCharacter = useCallback(() => {
    if (!worldId) {
        showToast("Error: No se puede guardar el personaje sin un mundo asociado.", "error");
        return;
    }
    let charToSave: Character = { ...character, worldId: worldId }; 
    if (!charToSave.id) {
      charToSave.id = `char-${Date.now()}`;
    }
    
    charToSave = {
      ...DEFAULT_CHARACTER,
      ...charToSave,
      identity: {...DEFAULT_CHARACTER_IDENTITY, ...charToSave.identity},
      baseAttributes: {...DEFAULT_CHARACTER_BASE_ATTRIBUTES, ...charToSave.baseAttributes},
      skills: {...DEFAULT_SKILLS, ...charToSave.skills},
      psychologicalTraits: {...DEFAULT_PSYCHOLOGICAL_TRAITS, ...charToSave.psychologicalTraits},
      socialTraits: {...DEFAULT_SOCIAL_TRAITS, ...charToSave.socialTraits},
      beliefs: {...DEFAULT_BELIEFS, ...charToSave.beliefs},
      priorities: {...DEFAULT_PRIORITIES, ...charToSave.priorities},
      narrative: {...DEFAULT_NARRATIVE, ...charToSave.narrative},
      aesthetics: {...DEFAULT_AESTHETICS, ...charToSave.aesthetics},
      optionalFeatures: { ...DEFAULT_CHARACTER_OPTIONAL_FEATURES, ...charToSave.optionalFeatures, 
        specialAbilities: (charToSave.optionalFeatures?.specialAbilities || []).map((ab, idx) => ({
            id: ab.id || `sa-saved-${Date.now()}-${idx}`, 
            name: ab.name || 'Habilidad sin nombre',
            description: ab.description || '',
            category: ab.category || POWER_CATEGORIES[POWER_CATEGORIES.length -1],
            level: ab.level === undefined ? 50 : ab.level,
        }))
      },
      comics: charToSave.comics || [],
      artGallery: charToSave.artGallery || [],
      isPublic: typeof charToSave.isPublic === 'boolean' ? charToSave.isPublic : DEFAULT_CHARACTER.isPublic,
    };


    try {
      const savedCharactersRaw = localStorage.getItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY);
      let savedCharacters: Character[] = savedCharactersRaw ? JSON.parse(savedCharactersRaw) : [];

      const existingCharacterIndex = savedCharacters.findIndex(c => c.id === charToSave.id);
      if (existingCharacterIndex > -1) {
        savedCharacters[existingCharacterIndex] = charToSave;
      } else {
        savedCharacters.push(charToSave);
      }

      localStorage.setItem(LOCAL_STORAGE_SAVED_CHARACTERS_KEY, JSON.stringify(savedCharacters));
      setCharacter(charToSave); 
      showToast(`¡Personaje "${charToSave.identity.name || 'Sin Nombre'}" guardado!`, "success");
    } catch (error) {
      console.error("Error guardando personaje en localStorage:", error);
      showToast("Error al guardar el personaje.", "error");
    }
  }, [character, worldId]);

  const handleTakeScreenshot = useCallback(async () => {
    if (typeof html2canvas === 'undefined') {
      showToast("Error: html2canvas no está cargada.", "error");
      return;
    }
    if (!sheetRef.current || !sheetRef.current.children[0]) {
      showToast("Error: No se encontró el área de la ficha para la captura.", "error");
      return;
    }
    setIsTakingScreenshot(true);
    const targetElement = sheetRef.current.children[0] as HTMLElement;
    const originalInlineStyle = targetElement.style.cssText;
    const captureWidthPx = 794;

    targetElement.style.width = `${captureWidthPx}px`;
    targetElement.style.margin = '0';

    try {
      const canvas = await html2canvas(targetElement, {
        scale: window.devicePixelRatio * 1.5,
        useCORS: true,
        backgroundColor: null,
        logging: false,
        width: captureWidthPx,
        windowWidth: captureWidthPx,
        scrollX: 0,
        scrollY: 0,
        letterRendering: true,
      });
      const imageDataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imageDataUrl;
      link.download = `${character.identity.name?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'personaje'}_captura_ocverse.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Captura de pantalla guardada.", "success");
    } catch (err: any) {
      console.error("Error al tomar la captura de pantalla:", err);
      showToast(`Error al tomar captura: ${err.message}`, "error");
    } finally {
      targetElement.style.cssText = originalInlineStyle;
      setIsTakingScreenshot(false);
    }
  }, [character]);

  const sanitizeAndSetCharacter = async (aiCharacterData: any) => {
    if (!worldId) {
      showToast("Error crítico: Falta ID del mundo para el personaje IA.", "error");
      setIsOneShotAiGenerating(false);
      return;
    }
    
    let baseCharForAi: Character = {
        ...DEFAULT_CHARACTER,
        id: `char-ai-${Date.now()}`,
        worldId: worldId,
    };
    
    const sanitizedPartial = sanitizePartialCharacterUpdate(aiCharacterData, baseCharForAi);
        
    const mergeDeep = (target: any, source: any): Character => {
        const output = { ...target };
        if (isObject(target) && isObject(source)) {
            Object.keys(source).forEach(key => {
                if (isObject(source[key]) && !Array.isArray(source[key])) { 
                    if (!(key in target) || typeof target[key] !== 'object' || Array.isArray(target[key])) {
                        Object.assign(output, { [key]: source[key] });
                    } else {
                        output[key] = mergeDeep(target[key], source[key]);
                    }
                } else {
                    Object.assign(output, { [key]: source[key] });
                }
            });
        }
        return output as Character;
    };
    const isObject = (item: any) => item && typeof item === 'object';

    let finalCharacter = mergeDeep(baseCharForAi, sanitizedPartial);
    
    const portraitImagePrompt = `
        Retrato épico de ${finalCharacter.identity?.name || 'Personaje Desconocido'}, ${finalCharacter.identity?.race || 'raza desconocida'}, ${finalCharacter.identity?.characterClass || 'clase desconocida'}. 
        Estilo: ${finalCharacter.aesthetics?.sheetStyle === SheetTheme.Game ? 'pixel art detallado' : 'arte fantástico digital, bien iluminado, detallado'}.
        Fondo: Sutil y atmosférico, que no distraiga del personaje. Evitar texto.
    `.trim();

    let imageUrl = DEFAULT_AESTHETICS.imageUrl;
    let fullBodyImageUrl = DEFAULT_AESTHETICS.fullBodyImageUrl;
    
    const ai = getAiClient();
    if (!ai) {
        showToast("La función de IA no está disponible. Falta la clave de API.", "error");
    } else {
        // Generate Portrait
        try {
            const imageResponse = await ai.models.generateImages({
                model: 'imagen-3.0-generate-002',
                prompt: portraitImagePrompt,
                config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
            });
            const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
            imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
            finalCharacter.aesthetics.imageUrl = imageUrl;
        } catch (imgErr: any) {
            console.error("Error generando retrato con IA:", imgErr);
            showToast("Error generando retrato para el personaje. ", "error");
        }

        // Generate Full Body Image if prompt exists
        if (finalCharacter.aesthetics.fullBodyImagePrompt && finalCharacter.aesthetics.fullBodyImagePrompt.trim() !== '') {
          showToast("Generando ilustración de cuerpo completo...", "info");
          try {
            const fullBodyImageResponse = await ai.models.generateImages({
                model: 'imagen-3.0-generate-002',
                prompt: finalCharacter.aesthetics.fullBodyImagePrompt,
                config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
            });
            const base64FullBodyBytes = fullBodyImageResponse.generatedImages[0].image.imageBytes;
            fullBodyImageUrl = `data:image/jpeg;base64,${base64FullBodyBytes}`;
            finalCharacter.aesthetics.fullBodyImageUrl = fullBodyImageUrl;
            showToast("Ilustración de cuerpo completo generada.", "success");
          } catch (fbImgErr: any) {
            console.error("Error generando ilustración de cuerpo completo con IA:", fbImgErr);
            showToast("Error generando ilustración de cuerpo completo.", "error");
          }
        }
    }
    
    finalCharacter.aesthetics = {
        ...DEFAULT_AESTHETICS,
        ...finalCharacter.aesthetics, 
        imageUrl: imageUrl, 
        fullBodyImageUrl: fullBodyImageUrl, 
        fullBodyImagePrompt: finalCharacter.aesthetics.fullBodyImagePrompt || '', // Ensure it's set
        sheetStyle: Object.values(SheetTheme).includes(finalCharacter.aesthetics.sheetStyle as SheetTheme)
                      ? finalCharacter.aesthetics.sheetStyle as SheetTheme
                      : getRandomElement([SheetTheme.Light, SheetTheme.Dark, SheetTheme.Game]),
        themeColor: finalCharacter.aesthetics.themeColor && /^#[0-9A-F]{6}$/i.test(finalCharacter.aesthetics.themeColor)
                      ? finalCharacter.aesthetics.themeColor
                      : CLASS_THEME_COLORS[finalCharacter.identity.characterClass] || getRandomHexColor(),
        sheetLayout: ['poster', 'tabs'].includes(finalCharacter.aesthetics.sheetLayout as SheetLayout)
                      ? finalCharacter.aesthetics.sheetLayout as SheetLayout
                      : 'poster',
      };
    
    finalCharacter.isPublic = typeof finalCharacter.isPublic === 'boolean' ? finalCharacter.isPublic : DEFAULT_CHARACTER.isPublic;

    setCharacter(finalCharacter);
    setIsOneShotAiGenerating(false);
    showToast(`Personaje "${finalCharacter.identity.name}" generado con IA.`, "success");
  };

  const handleAutofillWithAI = async () => {
    if (!worldId) {
        showToast("Selecciona un mundo antes de generar un personaje con IA.", "error");
        return;
    }
    setIsOneShotAiGenerating(true);
    const ai = getAiClient();
    if (!ai) {
        showToast("La función de IA no está disponible. Falta la clave de API.", "error");
        setIsOneShotAiGenerating(false);
        return;
    }

    const randomSeed = Date.now();
    const prompt = `
      Genera un personaje de fantasía completo, ÚNICO Y DIFERENTE cada vez, en formato JSON VÁLIDO para una ficha de personaje.
      TODO EL TEXTO EN LOS CAMPOS NARRATIVOS (personality, backstory, etc.) DEBE ESTAR EN ESPAÑOL.
      Sigue ESTRICTAMENTE la estructura y los tipos de datos especificados.
      REGLAS CRÍTICAS PARA EL JSON:
      1. El JSON debe ser un objeto único.
      2. Todas las claves y valores string DEBEN estar entre comillas dobles.
      3. Los números NO deben estar entre comillas.
      4. Los booleanos (true/false) NO deben estar entre comillas.
      5. Las listas (arrays) usan []. Los objetos usan {}.
      6. Sin comas al final del último elemento de un objeto o array.
      7. Asegura que los tipos de datos coincidan (string, number, boolean, array de strings, array de objetos).

      ESTRUCTURA Y EJEMPLO DE DATOS (Usa esta estructura, pero genera TUS PROPIOS valores únicos. RECUERDA: NARRATIVA EN ESPAÑOL):
      {
        "identity": {
          "name": "Valerius Stormblade", "nickname": "El Vigilante", "age": 32, "gender": "Masculino", "race": "Humano", "characterClass": "Guerrero", "rolePlayType": "Tanque Defensivo", "alignment": "Legal Neutral", "originLocation": "Ciudadela del Norte", "characterTags": ["Guerrero", "Defensor", "Honor"], "languagesSpoken": ["Común", "Imperial"], "affiliations": ["Guardia Pretoriana (Exiliado)", "Los Sin Estandarte"]
        },
        "baseAttributes": {
          "strength": 16, "dexterity": 14, "constitution": 15, "intelligence": 10, "wisdom": 12, "charisma": 11, "height": "1.85m", "weight": "85kg", "energy": 75, "beauty": 50, "style": 60, "hygiene": 70
        },
        "skills": {
          "perception": 60, "combatMelee": 70, "athletics": 65, "intimidation": 55, "insight": 60, "survival": 50, "history": 40, "medicine": 30
        },
        "psychologicalTraits": {
          "happiness": 55, "anxiety": 40, "patience": 70, "passion": 60, "humor": 50, "braveCowardly": 25, "reflectiveImpulsive": 40, "pacifistViolent": 70, "idealistPragmatic": 60, "isAmbitious": true, "isPerfectionist": false, "isJealous": false, "isCreative": true, "isDisciplined": true, "isGrumpy": false, "isOptimistic": true, "isPessimistic": false, "isCurious": true, "isCautious": true
        },
        "socialTraits": {
          "socialCharisma": 50, "empathy": 60, "generosity": 45, "aggression": 65, "libido": 50, "honestDeceptive": 40, "leaderFollower": 30, "politeRude": 60, "introvertExtrovert": 55, "isFlirtatious": false, "isForgiving": true, "isTerrifying": false, "isReliable": true, "isManipulative": false, "isGossipy": false, "isLoyal": true, "isSecretive": true, "isJudgmental": false, "isSupportive": true
        },
        "beliefs": { "higherPower": true, "scienceOverFaith": false, "luck": true, "magicExists": true, "goodAndEvilAreAbsolutes": false, "fateIsPredetermined": true, "afterlifeExists": true, "allLifeIsSacred": false },
        "priorities": { "justice": 5, "family": 4, "knowledge": 3, "health": 4, "opinionsOfOthers": 2, "power": 3, "wealth": 2, "love": 3, "freedom": 4, "community": 3, "selfImprovement": 4 },
        "narrative": {
          "personality": "Valerius es un guerrero estoico y honorable... (EN ESPAÑOL, MIN. 30 PALABRAS)", "backstory": "Criado en la austera Ciudadela del Norte... (EN ESPAÑOL, MIN. 30 PALABRAS)", "motivations": "Proteger a los inocentes... (EN ESPAÑOL, MIN. 20 PALABRAS)", "goalsShortTerm": "Investigar los recientes ataques... (EN ESPAÑOL, MIN. 20 PALABRAS)", "goalsLongTerm": "Restaurar el antiguo honor... (EN ESPAÑOL, MIN. 20 PALABRAS)", "internalConflicts": "Su rígido código moral... (EN ESPAÑOL, MIN. 20 PALABRAS)", "externalConflicts": "Una creciente organización criminal... (EN ESPAÑOL, MIN. 20 PALABRAS)", "importantRelationships": "Su mentor, el General Marcus... (EN ESPAÑOL, MIN. 20 PALABRAS)", "equipmentSpecialArtifacts": "Espada Larga 'Rompejuramentos', armadura pretoriana desgastada.", "healthStatus": "Algunas cicatrices de batalla antiguas, generalmente en buena salud.", "phobiasFears": "Temor a fallar a aquellos bajo su protección.", "scarsDistinctiveMarks": "Una cicatriz profunda sobre la ceja izquierda."
        },
        "aesthetics": { 
            "themeColor": "#3b82f6", 
            "sheetStyle": "dark", 
            "sheetLayout": "poster",
            "fullBodyImagePrompt": "Arte conceptual de un guerrero alto y musculoso con armadura de placas oscuras, capa desgarrada, sosteniendo una gran espada a dos manos. Fondo de ciudadela en ruinas bajo una luna tormentosa. Estilo realista oscuro."
        },
        "optionalFeatures": {
            "hasPartner": false, "hasChildren": false, "hasSiblings": true, "hasPets": false, "smokes": false, "drinksAlcohol": true, "hasCommittedCrimes": false,
            "specialAbilities": [ 
                { "id": "sa1", "name": "Sentido del Peligro Agudizado", "description": "Puede percibir amenazas inminentes momentos antes de que ocurran.", "category": "Mentales", "level": 75 }, 
                { "id": "sa2", "name": "Resistencia al Dolor Mejorada", "description": "Capaz de ignorar heridas que incapacitarían a otros.", "category": "Físicos", "level": 60 } 
            ]
        },
        "isPublic": true
      }

      Instrucciones detalladas para campos específicos (DEBES usar estas listas de claves para los objetos correspondientes):
      - Para "identity": incluye "rolePlayType", "characterTags" (array de strings), "languagesSpoken" (array de strings), "affiliations" (array de strings).
      - Para "baseAttributes": incluye "weight" (string, ej: "70kg").
      - Para "skills": Usa claves de esta lista: ${Object.keys(SKILL_NAMES).join(', ')}. Valores: números 0-100. Incluye al menos 8-12 habilidades variadas.
      - Para "psychologicalTraits": Para los campos booleanos (isAmbitious, etc.), usa claves de: ${Object.keys(PSYCHOLOGICAL_TRAIT_CHECKBOXES).join(', ')}.
      - Para "socialTraits": Para los campos booleanos (isFlirtatious, etc.), usa claves de: ${Object.keys(SOCIAL_TRAIT_CHECKBOXES).join(', ')}.
      - Para "beliefs": Usa claves de esta lista: ${Object.keys(BELIEF_NAMES).join(', ')}. Valores: booleanos (true/false).
      - Para "priorities": Usa claves de esta lista: ${Object.keys(PRIORITY_NAMES).join(', ')}. Valores: números 1-5.
      - Para "narrative": Cada campo de texto debe tener al menos 30-50 palabras y ser original y EN ESPAÑOL. Incluye "equipmentSpecialArtifacts", "healthStatus", "phobiasFears", "scarsDistinctiveMarks".
      - Para "aesthetics": "themeColor" debe ser un string hexadecimal (ej: "#RRGGBB"). "sheetStyle" debe ser "light", "dark", o "game". "sheetLayout" debe ser "poster" o "tabs". "fullBodyImagePrompt" DEBE ser un string descriptivo para una IA de imágenes (alta calidad, detallado, al menos 20 palabras).
      - Para "optionalFeatures":
          - Todos los campos booleanos (hasPartner, hasChildren, etc.) deben estar presentes con valor true o false.
          - "specialAbilities" DEBE ser un array de objetos. Cada objeto DEBE tener "id" (string único, ej: "sa-1"), "name" (string), "description" (string, breve descripción del poder EN ESPAÑOL), "category" (string, elige una de: ${POWER_CATEGORIES.join(', ')}), y "level" (number, 0-100). Incluye 1-3 habilidades.
      - Para "isPublic": Debe ser un valor booleano (true para público, false para privado).

      Asegura coherencia narrativa en todo el personaje.
      Token de aleatoriedad para variar: ${randomSeed}.
      Devuelve ÚNICAMENTE el objeto JSON VÁLIDO y COMPLETO. Sin texto adicional ni markdown alrededor.
    `;

    try {
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const responseText = response.text;
      let jsonString = (typeof responseText === 'string' ? responseText : '').trim();
      const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
      const match = jsonString.match(fenceRegex);
      if (match && match[2]) {
        jsonString = match[2].trim();
      }
      const parsedAiData = JSON.parse(jsonString);
      await sanitizeAndSetCharacter(parsedAiData);

    } catch (e) {
      console.error("Error generando personaje completo con IA:", e);
      showToast(`Error al generar personaje con IA: ${e instanceof Error ? e.message : String(e)}.`, "error");
      setIsOneShotAiGenerating(false);
    }
  };

  const handleOpenCalibrationModal = (category: CalibrationCategory) => {
    setCalibrationCategory(category);
    setIsCalibrationModalOpen(true);
  };

  const handleCloseCalibrationModal = () => {
    setIsCalibrationModalOpen(false);
    setCalibrationCategory(null);
  };

  const handleCalibrationComplete = (calibratedData: CalibratedAttributes) => {
    setCharacter(prev => {
      const updatedChar = { ...prev };
      if (calibratedData.baseAttributes) {
        updatedChar.baseAttributes = { ...prev.baseAttributes, ...calibratedData.baseAttributes };
      }
      if (calibratedData.psychologicalTraits) {
        updatedChar.psychologicalTraits = { ...prev.psychologicalTraits, ...calibratedData.psychologicalTraits };
      }
      if (calibratedData.socialTraits) {
        updatedChar.socialTraits = { ...prev.socialTraits, ...calibratedData.socialTraits };
      }
      return updatedChar;
    });
    showToast("Atributos calibrados con IA aplicados.", "success");
  };

  const handleAiChatWidgetUpdate = (updateData: PartialCharacterRecursive) => {
    const sanitizedPartial = sanitizePartialCharacterUpdate(updateData, character);
    setCharacter(prev => {
        const mergeDeep = (target: any, source: any): Character => {
            const output = { ...target };
            if (isObject(target) && isObject(source)) {
                Object.keys(source).forEach(key => {
                    if (isObject(source[key]) && !Array.isArray(source[key])) { 
                        if (!(key in target) || typeof target[key] !== 'object' || Array.isArray(target[key]))
                            Object.assign(output, { [key]: source[key] });
                        else
                            output[key] = mergeDeep(target[key], source[key]);
                    } else if (key === 'specialAbilities' && Array.isArray(source[key])) { 
                        
                        const existingAbilities = target.optionalFeatures?.specialAbilities || [];
                        const newAbilities = (source[key] as SpecialAbility[]).map((ab,idx) => ({...ab, id: ab.id || `chat-sa-${Date.now()}-${idx}`}));
                        if (output.optionalFeatures) {
                           output.optionalFeatures.specialAbilities = [...existingAbilities, ...newAbilities];
                        } else {
                           output.optionalFeatures = { ...DEFAULT_CHARACTER_OPTIONAL_FEATURES, specialAbilities: newAbilities };
                        }
                    }
                    else {
                        Object.assign(output, { [key]: source[key] });
                    }
                });
            }
            return output as Character;
        };
        const isObject = (item: any) => item && typeof item === 'object';

        return mergeDeep(prev, sanitizedPartial);
    });
    showToast("Ficha actualizada por el Asistente Chat IA.", "info");
  };


  const handleAiChatImageGenerationRequest = async () => {
    setIsChatAiImageGenerating(true);
    const ai = getAiClient();
    if (!ai) {
        showToast("La función de IA no está disponible. Falta la clave de API.", "error");
        setIsChatAiImageGenerating(false);
        return;
    }

    const imagePromptDetails = `
        Retrato de estilo arte fantástico de cuerpo completo, bien iluminado, detallado.
        Nombre: ${character.identity.name || 'Personaje Desconocido'}.
        Raza: ${character.identity.race || 'Raza Desconocida'}.
        Clase: ${character.identity.characterClass || 'Clase Desconocida'}.
        Origen: ${character.identity.originLocation || 'Origen Desconocido'}.
        Descripción: ${character.narrative.personality?.substring(0, 200) || 'Aspecto aventurero y único.'}
        ${character.identity.gender ? `Género: ${character.identity.gender}.` : ''}
        ${character.identity.age ? `Edad Aparente: ${character.identity.age}.` : ''}
        Color Temático Sugerido: ${character.aesthetics.themeColor}.
        Fondo: Sutil y atmosférico, que complemente al personaje. Evitar texto en la imagen.
    `.trim();

    try {
        const imageResponse = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: imagePromptDetails,
            config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
        });
        const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
        const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
        setCharacter(prev => ({
            ...prev,
            aesthetics: {
                ...prev.aesthetics,
                imageUrl: imageUrl,
            }
        }));
        showToast("Retrato generado por IA y añadido a la ficha.", "success");
    } catch (imgErr: any) {
        console.error("Error generando imagen con IA desde el chat:", imgErr);
        let errorMessage = "Error al generar imagen con IA.";
        if (imgErr.message && imgErr.message.includes('RESOURCE_EXHAUSTED')) {
            errorMessage = "Cuota de API de imágenes excedida.";
        } else if (imgErr && imgErr.message) {
            errorMessage += ` Detalles: ${imgErr.message}`;
        }
        showToast(errorMessage, "error");
    } finally {
        setIsChatAiImageGenerating(false);
    }
  };

  if (!worldId && !character.id) { 
    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
            <p className="text-xl text-neutral-600 dark:text-neutral-300">Cargando o redirigiendo...</p>
        </div>
    );
  }

  const isFirstStep = currentStep === FormStep.Identity;
  const isLastStep = currentStep === FormStep.Review;

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 md:p-6 lg:p-8 flex flex-col lg:flex-row gap-6 lg:gap-8 items-stretch">
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} type={toastType}/>
      <div className="lg:w-2/5 xl:w-[420px] flex-shrink-0 h-full">
         <div className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
            <p className="text-xs text-indigo-700 dark:text-indigo-300">
                {character.id && character.worldId ? 'Editando personaje para el mundo: ' : 'Creando personaje para el mundo: '} 
                <strong className="font-semibold">{worldName}</strong>
            </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <Button
              onClick={handleAutofillWithAI}
              variant="secondary"
              size="md"
              className="w-full flex items-center justify-center py-3"
              disabled={isOneShotAiGenerating || isChatAiImageGenerating || isTakingScreenshot || !worldId}
            >
              {isOneShotAiGenerating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2.5 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generando...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2zM12 9a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4z" />
                  </svg>
                 Relleno Mágico (IA)
                </>
              )}
            </Button>
            <Button
              onClick={() => setIsChatWidgetOpen(prev => !prev)}
              variant="secondary"
              size="md"
              className="w-full flex items-center justify-center py-3"
              disabled={isOneShotAiGenerating || isChatAiImageGenerating || isTakingScreenshot || !worldId}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
               Asistente Chat
            </Button>
        </div>
        <CharacterForm
          character={character}
          setCharacter={setCharacter}
          currentStep={currentStep}
          onNextStep={handleNextStep}
          onPrevStep={handlePrevStep}
          isFirstStep={isFirstStep}
          isLastStep={isLastStep}
          onDownload={handleDownloadSheet}
          onShare={handleShareSheet} 
          onSaveCharacter={handleSaveCharacter}
          onOpenCalibrationModal={handleOpenCalibrationModal}
          onTakeScreenshot={handleTakeScreenshot}
          isTakingScreenshot={isTakingScreenshot}
        />
      </div>
      <div className="lg:w-3/5 xl:flex-grow flex-grow min-h-0">
        <div className="sticky top-[calc(4rem+1.5rem)] h-[calc(100vh-7rem-1.5rem)] overflow-y-auto custom-scrollbar rounded-xl shadow-inner bg-neutral-100 dark:bg-neutral-900/50 p-1 md:p-2">
            <div className="px-3 pt-3 pb-1 md:px-4 md:pt-4 md:pb-2 text-center lg:text-left">
                <h2 className="text-xl font-semibold text-indigo-700 dark:text-indigo-400">Vista Previa en Vivo</h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">Tu creación, actualizada al instante.</p>
            </div>
            {(isChatAiImageGenerating || isTakingScreenshot || isOneShotAiGenerating) && (
                <div className="absolute inset-0 bg-neutral-800/80 backdrop-blur-sm flex flex-col items-center justify-center z-50 rounded-lg">
                    <svg className="animate-spin h-10 w-10 text-indigo-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="text-indigo-300 text-lg font-medium">
                        {isOneShotAiGenerating ? "IA está creando tu personaje..." : (isChatAiImageGenerating ? "IA está creando el retrato..." : "Generando captura...")}
                    </p>
                    <p className="text-indigo-400 text-xs">Esto puede tardar un momento.</p>
                </div>
            )}
            <div ref={sheetRef} className={`${(isChatAiImageGenerating || isTakingScreenshot || isOneShotAiGenerating) ? 'opacity-30 blur-sm' : ''} transition-opacity duration-300`}>
                 <CharacterSheet character={character} />
            </div>
        </div>
      </div>
      <AiCalibrationModal
        isOpen={isCalibrationModalOpen}
        onClose={handleCloseCalibrationModal}
        category={calibrationCategory}
        onCalibrationComplete={handleCalibrationComplete}
      />
      <AiChatWidget
        isOpen={isChatWidgetOpen}
        onClose={() => setIsChatWidgetOpen(false)}
        currentCharacter={character}
        onApplyUpdate={handleAiChatWidgetUpdate}
        onTriggerAiImageGeneration={handleAiChatImageGenerationRequest}
      />

      <SocialShareModal
        isOpen={isSocialShareModalOpen}
        onClose={() => setIsSocialShareModalOpen(false)}
        characterName={character.identity.name || "mi personaje"}
        appUrl={window.location.origin + window.location.pathname.replace(/\/$/, '')} 
      />
    </div>
  );
};