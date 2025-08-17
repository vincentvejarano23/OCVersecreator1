import React, { useState, useEffect, ChangeEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { World, DEFAULT_WORLD } from '../types';
import { PATHS, UNIVERSE_TYPES, TECHNOLOGY_LEVELS, MAGIC_LEVELS, GOVERNMENT_SYSTEMS, LOCAL_STORAGE_USER_WORLDS_KEY, DEFAULT_THEME_COLOR } from '../constants';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Select } from '../components/ui/Select';
import { Checkbox } from '../components/ui/Checkbox';
import { Toast } from '../components/ui/Toast';
import { ColorPicker } from '../components/ui/ColorPicker';
import { RadioGroup } from '../components/ui/RadioGroup';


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

const sanitizeWorldDataForSave = (world: World): World => {
  return {
    ...DEFAULT_WORLD, // Ensure all default fields are present
    ...world,
    id: world.id || `world-${Date.now()}`, // Ensure ID
    name: world.name || 'Mundo Sin Nombre',
    continentsRegions: Array.isArray(world.continentsRegions) ? world.continentsRegions.map(String) : [],
    dominantRaces: Array.isArray(world.dominantRaces) ? world.dominantRaces.map(String) : [],
    languagesSpoken: Array.isArray(world.languagesSpoken) ? world.languagesSpoken.map(String) : [],
    activeFactions: Array.isArray(world.activeFactions) ? world.activeFactions.map(String) : [],
    landscapeImageUrls: Array.isArray(world.landscapeImageUrls) ? world.landscapeImageUrls.map(String) : [],
    keyNationsOrPowers: Array.isArray(world.keyNationsOrPowers) ? world.keyNationsOrPowers.map(String) : [],
    numberOfMoons: world.numberOfMoons === undefined || world.numberOfMoons === null ? undefined : Number(world.numberOfMoons) || 0,
    isPublic: typeof world.isPublic === 'boolean' ? world.isPublic : false,
    profileTheme: world.profileTheme || 'light',
    profileTitleColor: world.profileTitleColor || DEFAULT_THEME_COLOR,
  };
};


export const WorldCreatorPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [worldData, setWorldData] = useState<World>(() => ({
    ...DEFAULT_WORLD,
    id: `world-initial-${Date.now()}`,
    profileTheme: 'light',
    profileTitleColor: DEFAULT_THEME_COLOR,
  }));
  const [isEditing, setIsEditing] = useState(false);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('info');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage(message);
    setToastType(type);
  };

  useEffect(() => {
    const state = location.state as { worldToEdit?: World };
    if (state?.worldToEdit) {
      setWorldData(sanitizeWorldDataForSave(state.worldToEdit));
      setIsEditing(true);
    } else {
      setWorldData({
        ...DEFAULT_WORLD,
        id: `world-new-${Date.now()}`,
        profileTheme: 'light',
        profileTitleColor: DEFAULT_THEME_COLOR,
        landscapeImageUrls: [], // Ensure arrays are initialized
        keyNationsOrPowers: [],
        continentsRegions: [],
        dominantRaces: [],
        languagesSpoken: [],
        activeFactions: [],
      });
      setIsEditing(false);
    }
  }, [location.state]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setWorldData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else if (name === 'numberOfMoons') {
      setWorldData(prev => ({ ...prev, [name]: value === '' ? undefined : parseInt(value, 10) || 0}));
    } else if (name === 'profileTheme') {
      setWorldData(prev => ({ ...prev, profileTheme: value as 'light' | 'dark'}));
    }
    else {
      setWorldData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleMultiSelectChange = (name: keyof World, value: string) => {
    const newArray = value.split(',').map(item => item.trim()).filter(item => item);
    setWorldData(prev => ({ ...prev, [name]: newArray }));
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>, fieldName: 'mapImageUrl' | 'planetIllustrationUrl' | 'landscapeImageUrls') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
       if (file.size > 2 * 1024 * 1024) { // 2MB limit
        showToast(`La imagen "${file.name}" es demasiado grande (máx 2MB).`, "error");
        e.target.value = ''; 
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (fieldName === 'landscapeImageUrls') {
          setWorldData(prev => ({
            ...prev,
            landscapeImageUrls: [...(prev.landscapeImageUrls || []), reader.result as string]
          }));
        } else {
          setWorldData(prev => ({ ...prev, [fieldName]: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  const removeLandscapeImage = (indexToRemove: number) => {
    setWorldData(prev => ({
        ...prev,
        landscapeImageUrls: (prev.landscapeImageUrls || []).filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleAiGenerateWorld = async () => {
    setIsLoadingAi(true);
    showToast("Generando detalles del mundo con IA...", "info");
    
    const ai = getAiClient();
    if (!ai) {
        showToast("La función de IA no está disponible. Falta la clave de API.", "error");
        setIsLoadingAi(false);
        return;
    }

    const basePrompt = `
      Eres un generador de mundos de fantasía y ciencia ficción. Crea un mundo DETALLADO y COHERENTE basado en las siguientes directrices iniciales (si se proporcionan):
      Nombre del Mundo (opcional): ${worldData.name || 'Aleatorio'}
      Tipo de Universo (opcional): ${worldData.universeType || 'Fantasía Clásica'}
      Nivel Tecnológico (opcional): ${worldData.technologyLevel || 'Medieval'}
      Nivel de Magia (opcional): ${worldData.magicLevel || 'Media'}

      Por favor, genera los siguientes campos en formato JSON VÁLIDO. Responde ÚNICAMENTE con el objeto JSON, sin texto adicional ni markdown.
      TODOS LOS TEXTOS DESCRIPTIVOS DEBEN ESTAR EN ESPAÑOL.

      El JSON DEBE incluir los siguientes campos de texto y TAMBIÉN los campos para los PROMPTS DE IMAGEN y los NUEVOS CAMPOS DE DISEÑO DE PERFIL:
      {
        "name": "Nombre Único y Creativo del Mundo",
        "universeType": "Ej: Fantasía Oscura, Space Opera (elige uno de: ${UNIVERSE_TYPES.join(', ')})",
        "technologyLevel": "Ej: Medieval, Futurista Avanzado (elige uno de: ${TECHNOLOGY_LEVELS.join(', ')})",
        "magicLevel": "Ej: Sutil, Alta y Peligrosa (elige uno de: ${MAGIC_LEVELS.join(', ')})",
        "continentsRegions": ["Nombre Continente/Región 1", "Nombre Continente/Región 2"],
        "predominantClimates": "Descripción de los climas, ej: Mayormente desolado y frío; tormentas de ceniza mágica.",
        "dominantRaces": ["Raza 1 (Ej: Humanos Corrompidos)", "Raza 2 (Ej: Elfos Sombríos)"],
        "languagesSpoken": ["Idioma Común", "Idioma Antiguo"],
        "governmentSystem": "Ej: Monarquía Absoluta (elige uno de: ${GOVERNMENT_SYSTEMS.join(', ')})",
        "predominantReligions": "Descripción de cultos o religiones, ej: Culto al Corazón del Vacío (dominante y corruptor).",
        "activeFactions": ["Facción 1 (Ej: La Orden del Alba Agonizante)", "Facción 2 (Ej: Los Devoradores de Ecos)"],
        "keyHistoricalConflicts": "Descripción breve de conflictos clave, ej: La Gran Fractura (evento cataclísmico).",
        "originStory": "Historia de origen del mundo (mínimo 100 palabras, máximo 300 palabras). EN ESPAÑOL.",
        "gravity": "Ej: 1g Estándar, 0.8g Ligera",
        "atmosphericComposition": "Ej: Similar a la Tierra, Metano Denso con Amoniaco",
        "numberOfMoons": 1, 
        "keyNationsOrPowers": ["Nación/Imperio A", "República de B"],
        
        "planetIllustrationImagePrompt": "Un prompt MUY DESCRIPTIVO y DETALLADO, optimizado para un modelo de generación de imágenes IA, para crear una vista desde el espacio del planeta. Incluye: estilo artístico (ej: fotorrealista, pintura digital épica), características clave (colores, nubes, lunas, anillos, luces de ciudades), y atmósfera general (ej: misterioso, vibrante).",
        "mapImagePrompt": "Un prompt MUY DESCRIPTIVO y DETALLADO, optimizado para un modelo de generación de imágenes IA, para crear un mapa ilustrado del mundo. Especifica: estilo del mapa (ej: pergamino antiguo, fantasía tipo Tolkien, holográfico sci-fi), características geográficas (montañas, ríos, ciudades importantes), y elementos decorativos (ej: rosa de los vientos).",
        "landscapeImagePrompts": [
          "Prompt MUY DESCRIPTIVO para paisaje 1: [Describe una escena icónica del mundo: bioma, región, elementos clave. Estilo artístico, iluminación. Optimizado para IA de imágenes.]",
          "Prompt MUY DESCRIPTIVO para paisaje 2: [Describe OTRA escena icónica DISTINTA. Optimizado para IA de imágenes.]"
        ],
        "profileTheme": "Elige 'light' o 'dark' para el tema del perfil del mundo.",
        "profileTitleColor": "Un color hexadecimal (ej: '#8b5cf6') para los títulos del perfil, que contraste bien con el profileTheme elegido."
      }
      Asegura que todos los campos estén completos y que el JSON sea válido. Las descripciones de texto deben ser ricas y evocadoras. Los prompts para imágenes deben ser EXCELENTES para un modelo de IA generador de imágenes. Solo 2 paisajes son suficientes para los prompts.
    `;

    try {
      const textResponse: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: basePrompt,
        config: { responseMimeType: "application/json" }
      });

      const responseText = textResponse.text;
      let jsonString = (typeof responseText === 'string' ? responseText : '').trim();
      
      const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
      const match = jsonString.match(fenceRegex);
      if (match && match[2]) {
        jsonString = match[2].trim();
      }
      
      const aiGeneratedData = JSON.parse(jsonString);

      // Update textual data first
      setWorldData(prev => sanitizeWorldDataForSave({
        ...prev,
        name: aiGeneratedData.name || prev.name,
        universeType: aiGeneratedData.universeType || prev.universeType,
        technologyLevel: aiGeneratedData.technologyLevel || prev.technologyLevel,
        magicLevel: aiGeneratedData.magicLevel || prev.magicLevel,
        continentsRegions: aiGeneratedData.continentsRegions || prev.continentsRegions,
        predominantClimates: aiGeneratedData.predominantClimates || prev.predominantClimates,
        dominantRaces: aiGeneratedData.dominantRaces || prev.dominantRaces,
        languagesSpoken: aiGeneratedData.languagesSpoken || prev.languagesSpoken,
        governmentSystem: aiGeneratedData.governmentSystem || prev.governmentSystem,
        predominantReligions: aiGeneratedData.predominantReligions || prev.predominantReligions,
        activeFactions: aiGeneratedData.activeFactions || prev.activeFactions,
        keyHistoricalConflicts: aiGeneratedData.keyHistoricalConflicts || prev.keyHistoricalConflicts,
        originStory: aiGeneratedData.originStory || prev.originStory,
        gravity: aiGeneratedData.gravity || prev.gravity,
        atmosphericComposition: aiGeneratedData.atmosphericComposition || prev.atmosphericComposition,
        numberOfMoons: aiGeneratedData.numberOfMoons === undefined ? prev.numberOfMoons : Number(aiGeneratedData.numberOfMoons),
        keyNationsOrPowers: aiGeneratedData.keyNationsOrPowers || prev.keyNationsOrPowers,
        profileTheme: aiGeneratedData.profileTheme === 'dark' ? 'dark' : 'light',
        profileTitleColor: aiGeneratedData.profileTitleColor && /^#[0-9A-F]{6}$/i.test(aiGeneratedData.profileTitleColor) ? aiGeneratedData.profileTitleColor : DEFAULT_THEME_COLOR,
        planetIllustrationUrl: '',
        mapImageUrl: '',
        landscapeImageUrls: [],
      }));
      showToast("¡Detalles textuales del mundo generados por IA!", "success");

      // Generate Planet Illustration
      if (aiGeneratedData.planetIllustrationImagePrompt) {
        showToast("Generando ilustración del planeta...", "info");
        try {
          const imageResponse = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: aiGeneratedData.planetIllustrationImagePrompt,
            config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
          });
          if (imageResponse.generatedImages && imageResponse.generatedImages.length > 0 && imageResponse.generatedImages[0].image) {
            const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
            setWorldData(prev => ({ ...prev, planetIllustrationUrl: `data:image/jpeg;base64,${base64ImageBytes}` }));
            showToast("Ilustración del planeta generada.", "success");
          } else {
            showToast("La IA no pudo generar la ilustración del planeta.", "error");
          }
        } catch (e: any) {
          console.error("Error generando ilustración del planeta:", e);
          showToast(`Error ilustrando planeta: ${e.message || String(e)}`, "error");
        }
      }

      // Generate Map Image
      if (aiGeneratedData.mapImagePrompt) {
        showToast("Generando mapa del mundo...", "info");
        try {
          const imageResponse = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: aiGeneratedData.mapImagePrompt,
            config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
          });
           if (imageResponse.generatedImages && imageResponse.generatedImages.length > 0 && imageResponse.generatedImages[0].image) {
            const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
            setWorldData(prev => ({ ...prev, mapImageUrl: `data:image/jpeg;base64,${base64ImageBytes}` }));
            showToast("Mapa del mundo generado.", "success");
          } else {
            showToast("La IA no pudo generar el mapa del mundo.", "error");
          }
        } catch (e: any) {
          console.error("Error generando mapa del mundo:", e);
          showToast(`Error generando mapa: ${e.message || String(e)}`, "error");
        }
      }

      // Generate Landscape Images
      if (aiGeneratedData.landscapeImagePrompts && Array.isArray(aiGeneratedData.landscapeImagePrompts)) {
        const landscapeUrls: string[] = [];
        const promptsToGenerate = aiGeneratedData.landscapeImagePrompts.slice(0, 4); 

        for (let i = 0; i < promptsToGenerate.length; i++) {
          const landscapePrompt = promptsToGenerate[i];
          if (landscapePrompt && typeof landscapePrompt === 'string' && landscapePrompt.trim() !== '') {
            showToast(`Generando paisaje ${i + 1} de ${promptsToGenerate.length}...`, "info");
            try {
              const imageResponse = await ai.models.generateImages({
                model: 'imagen-3.0-generate-002',
                prompt: landscapePrompt,
                config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
              });
              if (imageResponse.generatedImages && imageResponse.generatedImages.length > 0 && imageResponse.generatedImages[0].image) {
                const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
                landscapeUrls.push(`data:image/jpeg;base64,${base64ImageBytes}`);
                showToast(`Paisaje ${i + 1} generado.`, "success");
              } else {
                showToast(`La IA no pudo generar el paisaje ${i + 1}.`, "error");
              }
            } catch (e: any) {
              console.error(`Error generando paisaje ${i + 1}:`, e);
              showToast(`Error generando paisaje ${i + 1}: ${e.message || String(e)}`, "error");
            }
          }
        }
        setWorldData(prev => ({ ...prev, landscapeImageUrls: landscapeUrls }));
        if (landscapeUrls.length > 0) {
            showToast("Generación de paisajes completada.", "success");
        } else if (promptsToGenerate.some(p => p && typeof p === 'string' && p.trim() !== '')) {
             showToast("No se pudieron generar paisajes.", "error");
        }
      }
      showToast("Proceso de generación IA completado.", "info");

    } catch (error: any) {
      console.error("Error generando mundo con IA:", error);
      showToast(`Error al generar con IA: ${error.message || String(error)}`, "error");
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!worldData.name.trim()) {
      showToast("El nombre del mundo es obligatorio.", "error");
      return;
    }
    const finalWorldData = sanitizeWorldDataForSave(worldData);

    try {
      const storedUserWorldsRaw = localStorage.getItem(LOCAL_STORAGE_USER_WORLDS_KEY);
      let userWorlds: World[] = storedUserWorldsRaw ? JSON.parse(storedUserWorldsRaw) : [];
      if (isEditing) {
        userWorlds = userWorlds.map(w => w.id === finalWorldData.id ? finalWorldData : w);
      } else {
        if (userWorlds.some(w => w.id === finalWorldData.id)) {
            finalWorldData.id = `world-${Date.now()}-${Math.random().toString(16).slice(2)}`;
        }
        userWorlds.push(finalWorldData);
      }
      localStorage.setItem(LOCAL_STORAGE_USER_WORLDS_KEY, JSON.stringify(userWorlds));
      showToast(`Mundo "${finalWorldData.name}" ${isEditing ? 'actualizado' : 'creado'} con éxito.`, "success");
      navigate(`${PATHS.WORLD_PROFILE}/${finalWorldData.id}`);
    } catch (error) {
        console.error("Error guardando mundo:", error);
        showToast("Error al guardar el mundo.", "error");
    }
  };
  
  const FormFieldGrid: React.FC<{children: React.ReactNode}> = ({ children }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 mb-6">{children}</div>
  );

  const worldProfileThemeOptions: Array<{label: string, value: 'light' | 'dark'}> = [
    { label: 'Claro', value: 'light' },
    { label: 'Oscuro', value: 'dark' },
  ];

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} type={toastType} />
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 sm:text-4xl">
          {isEditing ? 'Editar Mundo' : 'Crear Nuevo Mundo'}
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-lg text-neutral-600 dark:text-neutral-300">
          {isEditing ? `Modifica los detalles de "${worldData.name}".` : "Da vida a un nuevo universo para tus personajes."}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8 p-6 bg-white dark:bg-neutral-800 rounded-xl shadow-2xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-4 border-b border-neutral-300 dark:border-neutral-700">
          <h2 className="text-xl font-semibold text-indigo-700 dark:text-indigo-400">Información General</h2>
          <Button type="button" onClick={handleAiGenerateWorld} variant="secondary" size="md" disabled={isLoadingAi} className="w-full sm:w-auto">
            {isLoadingAi ? (
              <>
                <svg className="animate-spin -ml-1 mr-2.5 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generando con IA...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                 <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2zM12 9a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                Autocompletar con IA
              </>
            )}
          </Button>
        </div>
        
        <FormFieldGrid>
            <Input label="Nombre del Mundo" name="name" value={worldData.name} onChange={handleChange} required />
            <Select label="Tipo de Universo" name="universeType" value={worldData.universeType} onChange={handleChange} options={UNIVERSE_TYPES.map(t => ({ value: t, label: t }))} />
        </FormFieldGrid>
        <FormFieldGrid>
            <Select label="Nivel Tecnológico" name="technologyLevel" value={worldData.technologyLevel} onChange={handleChange} options={TECHNOLOGY_LEVELS.map(t => ({ value: t, label: t }))} />
            <Select label="Nivel de Magia" name="magicLevel" value={worldData.magicLevel} onChange={handleChange} options={MAGIC_LEVELS.map(t => ({ value: t, label: t }))} />
        </FormFieldGrid>
         <FormFieldGrid>
            <Input label="Gravedad (Ej: 1g Estándar)" name="gravity" value={worldData.gravity || ''} onChange={handleChange} />
            <Input label="Composición Atmosférica" name="atmosphericComposition" value={worldData.atmosphericComposition || ''} onChange={handleChange} />
        </FormFieldGrid>
        <FormFieldGrid>
            <Input type="number" label="Número de Lunas" name="numberOfMoons" value={worldData.numberOfMoons === undefined ? '' : worldData.numberOfMoons} onChange={handleChange} min="0" />
            <Select label="Sistema de Gobierno Principal" name="governmentSystem" value={worldData.governmentSystem} onChange={handleChange} options={GOVERNMENT_SYSTEMS.map(t => ({ value: t, label: t }))} />
        </FormFieldGrid>

        <div>
          <Textarea label="Historia de Origen" name="originStory" value={worldData.originStory} onChange={handleChange} rows={6} placeholder="Describe cómo se formó este mundo, sus mitos fundacionales y eventos primordiales..." />
        </div>

        <h2 className="text-xl font-semibold text-indigo-700 dark:text-indigo-400 pt-4 border-t border-neutral-300 dark:border-neutral-700">Geografía y Cultura</h2>
        <FormFieldGrid>
            <Input label="Continentes/Regiones (separados por comas)" name="continentsRegions" value={(worldData.continentsRegions || []).join(', ')} onChange={(e) => handleMultiSelectChange('continentsRegions', e.target.value)} />
            <Input label="Climas Predominantes" name="predominantClimates" value={worldData.predominantClimates} onChange={handleChange} />
        </FormFieldGrid>
        <FormFieldGrid>
            <Input label="Razas/Especies Dominantes (separadas por comas)" name="dominantRaces" value={(worldData.dominantRaces || []).join(', ')} onChange={(e) => handleMultiSelectChange('dominantRaces', e.target.value)} />
            <Input label="Idiomas Comunes (separados por comas)" name="languagesSpoken" value={(worldData.languagesSpoken || []).join(', ')} onChange={(e) => handleMultiSelectChange('languagesSpoken', e.target.value)} />
        </FormFieldGrid>
        
        <h2 className="text-xl font-semibold text-indigo-700 dark:text-indigo-400 pt-4 border-t border-neutral-300 dark:border-neutral-700">Conflictos y Facciones</h2>
        <div>
            <Textarea label="Conflictos Históricos Clave" name="keyHistoricalConflicts" value={worldData.keyHistoricalConflicts} onChange={handleChange} rows={3} placeholder="Grandes guerras, cataclismos, eras de cambio..." />
        </div>
         <FormFieldGrid>
            <Input label="Religiones/Cultos Predominantes" name="predominantReligions" value={worldData.predominantReligions} onChange={handleChange} />
            <Input label="Naciones/Potencias Clave (separadas por comas)" name="keyNationsOrPowers" value={(worldData.keyNationsOrPowers || []).join(', ')} onChange={(e) => handleMultiSelectChange('keyNationsOrPowers', e.target.value)} />
        </FormFieldGrid>
        <div>
             <Input label="Otras Facciones Activas (separadas por comas)" name="activeFactions" value={(worldData.activeFactions || []).join(', ')} onChange={(e) => handleMultiSelectChange('activeFactions', e.target.value)} />
        </div>
        
        <h2 className="text-xl font-semibold text-indigo-700 dark:text-indigo-400 pt-4 border-t border-neutral-300 dark:border-neutral-700">Ilustraciones del Mundo</h2>
        <FormFieldGrid>
            <div>
                <Input label="URL de Ilustración del Planeta (Vista Espacial)" name="planetIllustrationUrl" value={worldData.planetIllustrationUrl || ''} onChange={handleChange} placeholder="https://ejemplo.com/planeta.jpg" />
                <label htmlFor="planetIllustrationUpload" className="mt-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 block">O subir archivo:</label>
                <Input type="file" id="planetIllustrationUpload" accept="image/*" onChange={(e) => handleImageUpload(e, 'planetIllustrationUrl')} />
                {worldData.planetIllustrationUrl && <img src={worldData.planetIllustrationUrl} alt="Vista previa Planeta" className="mt-2 max-h-32 rounded border border-neutral-300 dark:border-neutral-600"/>}
            </div>
            <div>
                <Input label="URL del Mapa del Mundo" name="mapImageUrl" value={worldData.mapImageUrl || ''} onChange={handleChange} placeholder="https://ejemplo.com/mapa.jpg" />
                <label htmlFor="mapImageUpload" className="mt-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 block">O subir archivo:</label>
                <Input type="file" id="mapImageUpload" accept="image/*" onChange={(e) => handleImageUpload(e, 'mapImageUrl')} />
                {worldData.mapImageUrl && <img src={worldData.mapImageUrl} alt="Vista previa Mapa" className="mt-2 max-h-32 rounded border border-neutral-300 dark:border-neutral-600"/>}
            </div>
        </FormFieldGrid>
         <div>
            <label htmlFor="landscapeImageUpload" className="text-sm font-medium text-neutral-700 dark:text-neutral-300 block mb-1">Subir Imágenes de Paisajes (múltiples):</label>
            <Input type="file" id="landscapeImageUpload" accept="image/*" onChange={(e) => handleImageUpload(e, 'landscapeImageUrls')} multiple />
            {(worldData.landscapeImageUrls && worldData.landscapeImageUrls.length > 0) && (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {worldData.landscapeImageUrls.map((url, index) => (
                        <div key={index} className="relative group">
                            <img src={url} alt={`Paisaje ${index + 1}`} className="w-full h-28 object-cover rounded-md border border-neutral-300 dark:border-neutral-600"/>
                            <Button type="button" onClick={() => removeLandscapeImage(index)} variant="danger" size="sm" isIconOnly className="absolute top-1 right-1 !p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
        
        <h2 className="text-xl font-semibold text-indigo-700 dark:text-indigo-400 pt-4 border-t border-neutral-300 dark:border-neutral-700">Diseño del Perfil del Mundo</h2>
        <FormFieldGrid>
            <RadioGroup
                label="Tema del Perfil"
                name="profileTheme"
                options={worldProfileThemeOptions}
                selectedValue={worldData.profileTheme || 'light'}
                onChange={(value) => handleChange({ target: { name: 'profileTheme', value } } as any)}
            />
            <ColorPicker
                label="Color de Títulos del Perfil"
                name="profileTitleColor"
                value={worldData.profileTitleColor || DEFAULT_THEME_COLOR}
                onChange={handleChange}
            />
        </FormFieldGrid>

        <div className="pt-6 border-t border-neutral-300 dark:border-neutral-700">
          <Checkbox label="Hacer este mundo público (visible en la galería de mundos, si existiera)" name="isPublic" checked={worldData.isPublic} onChange={handleChange} />
        </div>

        <div className="flex justify-end space-x-4 pt-6">
          <Button type="button" variant="secondary" onClick={() => navigate(PATHS.WORLD_SELECTION)}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={isLoadingAi}>
            {isLoadingAi ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Crear Mundo')}
          </Button>
        </div>
      </form>
    </div>
  );
};