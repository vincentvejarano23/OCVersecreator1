import React, { useState, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Textarea } from './ui/Textarea';
import { Select } from './ui/Select';
import { CalibrationCategory, CALIBRATION_QUESTIONS_CONFIG, CalibrationQuestion } from '../constants';
import { UserAnswers, CalibratedAttributes, CharacterBaseAttributes, PsychologicalTraitsData, SocialTraitsData, DEFAULT_CHARACTER_BASE_ATTRIBUTES, DEFAULT_PSYCHOLOGICAL_TRAITS, DEFAULT_SOCIAL_TRAITS } from '../types';

interface AiCalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: CalibrationCategory | null;
  onCalibrationComplete: (calibratedData: CalibratedAttributes) => void;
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

export const AiCalibrationModal: React.FC<AiCalibrationModalProps> = ({ isOpen, onClose, category, onCalibrationComplete }) => {
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const questions = category ? CALIBRATION_QUESTIONS_CONFIG[category] : [];

  useEffect(() => {
    setAnswers({});
    setError(null);
  }, [category, isOpen]);

  const handleInputChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (!category) return;
    setIsLoading(true);
    setError(null);
    
    const ai = getAiClient();
    if (!ai) {
        setError("La función de IA no está disponible. Falta la clave de API.");
        setIsLoading(false);
        return;
    }

    let promptContext = "";
    let expectedFormat: Record<string, string> = {};
    let defaultValues: any = {};

    switch (category) {
        case 'baseAttributes':
            promptContext = "Atributos Base y Físico (Fuerza, Destreza, etc., valores RPG 1-20; Sliders como Energía, Belleza 0-100)";
            expectedFormat = { strength: "number (1-20)", dexterity: "number (1-20)", constitution: "number (1-20)", intelligence: "number (1-20)", wisdom: "number (1-20)", charisma: "number (1-20)", height: "string (ej: 1.8m)", energy: "number (0-100)", beauty: "number (0-100)", style: "number (0-100)", hygiene: "number (0-100)" };
            defaultValues = DEFAULT_CHARACTER_BASE_ATTRIBUTES;
            break;
        case 'psychologicalTraits':
             promptContext = "Rasgos Psicológicos (Sliders como Felicidad, Ansiedad 0-100; Sliders bipolares como Valiente/Cobarde 0-100; Checkboxes como Ambicioso true/false)";
             expectedFormat = { happiness: "number (0-100)", anxiety: "number (0-100)", patience: "number (0-100)", passion: "number (0-100)", humor: "number (0-100)", braveCowardly: "number (0-100)", reflectiveImpulsive: "number (0-100)", pacifistViolent: "number (0-100)", idealistPragmatic: "number (0-100)", isAmbitious: "boolean", isPerfectionist: "boolean", isJealous: "boolean", isCreative: "boolean", isDisciplined: "boolean", isGrumpy: "boolean", isOptimistic: "boolean", isPessimistic: "boolean", isCurious: "boolean", isCautious: "boolean" };
             defaultValues = DEFAULT_PSYCHOLOGICAL_TRAITS;
            break;
        case 'socialTraits':
            promptContext = "Rasgos Sociales (Sliders como Carisma Social, Empatía 0-100; Sliders bipolares como Honesto/Engañoso 0-100; Checkboxes como Coqueto true/false)";
            expectedFormat = { socialCharisma: "number (0-100)", empathy: "number (0-100)", generosity: "number (0-100)", aggression: "number (0-100)", libido: "number (0-100)", honestDeceptive: "number (0-100)", leaderFollower: "number (0-100)", politeRude: "number (0-100)", introvertExtrovert: "number (0-100)", isFlirtatious: "boolean", isForgiving: "boolean", isTerrifying: "boolean", isReliable: "boolean", isManipulative: "boolean", isGossipy: "boolean", isLoyal: "boolean", isSecretive: "boolean", isJudgmental: "boolean", isSupportive: "boolean" };
            defaultValues = DEFAULT_SOCIAL_TRAITS;
            break;
        default:
            setError("Categoría de calibración no válida.");
            setIsLoading(false);
            return;
    }

    const userAnswersString = questions.map(q => `${q.text}: ${answers[q.id] || 'No respondido'}`).join('\n');

    const prompt = `
      Eres un asistente IA experto en calibrar atributos de personajes RPG basado en descripciones del usuario.
      El usuario ha respondido a las siguientes preguntas sobre los ${promptContext} de su personaje:
      ${userAnswersString}

      Basado EN ESTAS RESPUESTAS, sugiere valores para los siguientes atributos. Responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional ni markdown.
      El JSON debe tener la siguiente estructura y tipos de datos (los valores deben ser consistentes con las respuestas del usuario):
      ${JSON.stringify(expectedFormat, null, 2)}

      Si no puedes determinar un valor para un atributo específico basado en las respuestas, omite esa clave del JSON o usa un valor neutral/predeterminado razonable (ej: 50 para sliders 0-100, 10 para RPG 1-20, false para booleanos).
      Prioriza la información proporcionada por el usuario.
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
      
      const calibratedResult: CalibratedAttributes = {};
      if (category === 'baseAttributes') {
        calibratedResult.baseAttributes = { ...defaultValues, ...parsedAiData } as Partial<CharacterBaseAttributes>;
      } else if (category === 'psychologicalTraits') {
        calibratedResult.psychologicalTraits = { ...defaultValues, ...parsedAiData } as Partial<PsychologicalTraitsData>;
      } else if (category === 'socialTraits') {
        calibratedResult.socialTraits = { ...defaultValues, ...parsedAiData } as Partial<SocialTraitsData>;
      }
      
      onCalibrationComplete(calibratedResult);
      onClose();

    } catch (e: any) {
      console.error("Error calibrando atributos con IA:", e);
      setError(`Error al obtener calibración de IA: ${e.message || String(e)}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !category) {
    return null;
  }
  
  const currentCategoryTitle = category === 'baseAttributes' ? 'Atributos Base y Físico' 
                             : category === 'psychologicalTraits' ? 'Mente y Psicología' 
                             : 'Rasgos Sociales';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-indigo-500 dark:text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.692M9.75 3.104a3.75 3.75 0 10-7.5 0M9.75 3.104a3.75 3.75 0 117.5 0M9.75 3.104V1.5M3 13.25v2.5A2.25 2.25 0 005.25 18h13.5A2.25 2.25 0 0021 15.75v-2.5M3 13.25V12A2.25 2.25 0 015.25 9.75h13.5A2.25 2.25 0 0121 12v1.25M3 13.25a3.75 3.75 0 107.5 0M3 13.25a3.75 3.75 0 117.5 0m0 0V8.242c0-.961.646-1.636 1.774-1.897C13.252 6.16 14.17 5.25 15.75 5.25c1.241 0 2.37.604 3 1.5M16.5 13.25a3.75 3.75 0 10-7.5 0m7.5 0a3.75 3.75 0 11-7.5 0m0 0V8.242m0 5.008c-.18-.02-.36-.027-.539-.027c-.249 0-.495.018-.737.052M12 12c.18.02.36.027.539.027.249 0 .495-.018.737.052m0 0V8.242M12 12c-.18.02-.36-.027-.539-.027c-.249 0-.495.018-.737.052M7.5 15.75c0 .363.023.722.067 1.076" />
            </svg>
           Calibración IA: {currentCategoryTitle}
        </div>
      }
      size="2xl"
      footerContent={
        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isLoading || questions.length === 0 || questions.some(q => !answers[q.id]?.trim())} 
            variant="primary"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2.5 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Calibrando...
              </>
            ) : "Obtener Sugerencias"}
          </Button>
        </div>
      }
    >
      <p className="text-sm text-neutral-600 dark:text-neutral-300 mb-4">
        Responde a las siguientes preguntas para ayudar a la IA a calibrar los atributos de tu personaje.
        Intenta ser descriptivo para obtener mejores resultados. La IA te dará sugerencias para los valores numéricos.
      </p>
      {error && <p className="mb-3 text-sm text-red-600 dark:text-red-400 p-3 bg-red-100 dark:bg-red-900/30 rounded-md">{error}</p>}
      <div className="space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
        {questions.map((q: CalibrationQuestion) => (
          <div key={q.id}>
            {q.type === 'textarea' && (
              <Textarea
                label={q.text}
                id={q.id}
                value={answers[q.id] || ''}
                onChange={(e) => handleInputChange(q.id, e.target.value)}
                rows={3}
                placeholder="Describe con detalle..."
                required
              />
            )}
            {q.type === 'select' && q.options && (
              <Select
                label={q.text}
                id={q.id}
                value={answers[q.id] || ''}
                onChange={(e) => handleInputChange(q.id, e.target.value)}
                options={[{value: '', label: 'Selecciona una opción...'}, ...q.options.map(opt => ({ value: opt, label: opt }))]}
                required
              />
            )}
          </div>
        ))}
        {questions.length === 0 && (
            <p className="text-neutral-500 dark:text-neutral-400 py-4 text-center">No hay preguntas de calibración disponibles para esta categoría.</p>
        )}
      </div>
    </Modal>
  );
};