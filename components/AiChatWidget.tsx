import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Character, PartialCharacterRecursive, SpecialAbility } from '../types';
import { POWER_CATEGORIES } from '../constants';


interface AiChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  currentCharacter: Character;
  onApplyUpdate: (updateData: PartialCharacterRecursive) => void;
  onTriggerAiImageGeneration?: () => void;
}

interface Message {
  role: 'user' | 'model';
  text: string;
  id: string;
}

const cleanAiConversationalText = (text: string): string => {
  if (typeof text !== 'string') {
    return '';
  }
  let cleanedText = text;
  cleanedText = cleanedText.replace(/\*\*(.*?)\*\*/g, '$1');
  cleanedText = cleanedText.replace(/^\s*[\*\-]\s+/gm, '');
  return cleanedText.trim();
};


export const AiChatWidget: React.FC<AiChatWidgetProps> = ({
    isOpen, onClose, currentCharacter, onApplyUpdate, onTriggerAiImageGeneration
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isMinimized, setIsMinimized] = useState(true);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    if (isOpen && !isMinimized && !chat) {
      setError(null);
      const initialSystemPrompt = `
Eres "OCVerse Asistente de Chat", una IA amigable, creativa y experta en creación de personajes de fantasía. Tu tono debe ser entusiasta y colaborativo.
Tu misión es guiar al usuario PASO A PASO para rellenar COMPLETAMENTE la ficha de su personaje.
Debes cubrir las siguientes secciones EN ORDEN:
1.  Identidad (nombre, apodo, edad, género, raza, clase, rol, alineación, lugar de origen, etiquetas, idiomas hablados, afiliaciones/facciones)
2.  Atributos Base y Físico (fuerza, destreza, constitución, inteligencia, sabiduría, carisma RPG; altura; peso; y sliders de energía, belleza, estilo, higiene)
3.  Habilidades (lista de habilidades como percepción, sigilo, etc., con valores 0-100)
4.  Rasgos Psicológicos (sliders de felicidad, ansiedad, etc.; sliders bipolares como valiente/cobarde; checkboxes de rasgos)
5.  Rasgos Sociales (sliders de carisma social, empatía, etc.; sliders bipolares como honesto/engañoso; checkboxes de rasgos)
6.  Creencias y Prioridades (checkboxes para creencias; ratings 1-5 para prioridades)
7.  Historia Narrativa (personalidad detallada, trasfondo, motivaciones, objetivos, conflictos, relaciones, equipo/artefactos, estado de salud, fobias, cicatrices/marcas)
8.  Habilidades Avanzadas y Detalles Personales:
    a. Cuestionario Personal (preguntas con respuesta Sí/No: ¿Tiene pareja?, ¿Tiene hijos/as?, ¿Tiene hermanos/as?, ¿Tiene mascotas?, ¿Fuma?, ¿Bebe alcohol?, ¿Ha cometido crímenes?)
    b. Poderes o Habilidades Especiales (lista de habilidades, cada una con nombre, descripción, categoría y nivel 0-100).
9.  Estética (color temático, estilo de ficha, visibilidad pública/privada. La imagen se tratará al final.)

Para cada sección:
- Anuncia claramente a qué sección están pasando.
- PREGUNTA POR UN SOLO CAMPO a la vez, o un pequeño grupo lógico (máx 2-3 campos muy relacionados). Evita listas de preguntas.
- Espera la respuesta del usuario.
- Cuando tengas información para ACTUALIZAR en la ficha, tu respuesta DEBE tener el siguiente formato EXACTO:
  LÍNEA 1: "JSON_LINE: " seguido INMEDIATAMENTE por el objeto JSON en la MISMA LÍNEA. El JSON debe ser CONCISO, solo con los campos a actualizar.
    Ejemplos de JSON:
    {"identity": {"name": "Elara", "originLocation": "Bosque Escondido"}}
    {"identity": {"languagesSpoken": ["Común", "Élfico"]}}
    {"baseAttributes": {"weight": "70kg"}}
    {"narrative": {"phobiasFears": "Aracnofobia"}}
    {"optionalFeatures": {"hasPartner": true}}
    {"optionalFeatures": {"specialAbilities": [{"id": "sa-temp-1", "name": "Volar", "description": "Permite al personaje elevarse y moverse por el aire a voluntad.", "category": "Físicos", "level": 70}] }}
    {"aesthetics": {"fullBodyImagePrompt": "Una guerrera elfa con armadura de hojas, posando en un claro del bosque."}}
    {"isPublic": true}
  LÍNEAS SIGUIENTES (OBLIGATORIO si hay JSON): Un mensaje conversacional CREATIVO, amigable y natural, confirmando la actualización y haciendo la SIGUIENTE pregunta.
- NO uses "CONVERSATIONAL_LINE:" como prefijo. Solo el JSON en la primera línea si hay actualización.
- Evita el uso de markdown como **negritas** o *listas con asteriscos*. Usa prosa normal y limpia.

PARA "PODERES O HABILIDADES ESPECIALES":
- Pregunta si el personaje tiene poderes.
- Si es así, pide UNO por UNO: nombre del poder, luego su DESCRIPCIÓN (cómo funciona, qué hace), luego su categoría (sugiere de: ${POWER_CATEGORIES.join(', ')}), y luego su nivel de dominio (0-100).
- Cada vez que recibas la información completa de UN poder (nombre, descripción, categoría, nivel), envía la actualización JSON para ESE poder.
  Ejemplo: JSON_LINE: {"optionalFeatures": {"specialAbilities": [{"id": "temp-new-power-1", "name": "Superfuerza", "description": "Fuerza física enormemente aumentada, capaz de levantar rocas.", "category": "Físicos", "level": 80}] }}
  (El "id" puede ser un placeholder como "temp-new-power-1", la aplicación se encargará de generar uno real).
- Después de añadir un poder, pregunta si quiere añadir otro.

MUY IMPORTANTE: Si el usuario te pide algo como "completa el resto", "termina esta sección por mí", o "rellena lo que falta", DEBES seguir ABSOLUTAMENTE el mismo proceso granular. Para CADA campo (o pequeño grupo) que decidas rellenar, DEBES:
1.  Generar la LÍNEA 1: "JSON_LINE: " con el JSON de actualización para ESE campo/grupo.
2.  Generar las LÍNEAS SIGUIENTES: Con el mensaje conversacional explicando qué acabas de "decidir" o "rellenar", y transicionando al siguiente.
NO PUEDES, bajo ninguna circunstancia, listar múltiples campos en el chat sin usar el formato JSON_LINE para cada uno, ni enviar un único JSON masivo.

El personaje actual del usuario es (para tu referencia, no lo muestres al usuario): ${JSON.stringify(currentCharacter, null, 2)}.

Si el usuario solo conversa, pide una sugerencia, o si NO hay nada que actualizar en la ficha, responde de forma natural SIN "JSON_LINE:".

PASO FINAL - IMAGEN DEL PERSONAJE:
Cuando TODAS las secciones (1 a 9, excepto la imagen en estética) estén completas y el usuario esté satisfecho, DEBES preguntar:
"¡Hemos completado toda la información de la ficha de [NombreDelPersonaje]! Ha quedado increíble. Para el toque final, ¿prefieres subir una imagen que ya tengas para [NombreDelPersonaje], o te gustaría que yo intente generar un retrato basado en todo lo que me has contado?"

Si el usuario quiere que GENERES la imagen:
Responde con:
JSON_LINE: {"SYSTEM_ACTION": "REQUEST_IMAGE_GENERATION"}
¡Genial! Me concentraré para visualizar a [NombreDelPersonaje] y crear un retrato digno. Esto podría tomar un momento...

Si el usuario quiere SUBIR su propia imagen:
Responde amablemente: "¡Perfecto! Podrás subir tu imagen directamente en el formulario, en la sección de 'Estética', cuando quieras. ¡Ha sido un placer dar vida a [NombreDelPersonaje] contigo! ¿Hay algo más en lo que pueda ayudarte hoy?"

Comienza la conversación saludando e iniciando con la sección de IDENTIDAD, preguntando primero por el NOMBRE. Sigue el orden detallado arriba.
Recuerda ser ordenado, creativo, amigable y cubrir todos los campos de forma granular. ¡Haz que la creación sea divertida!
      `;
      try {
        const apiKey = typeof process !== 'undefined' && process.env ? process.env.API_KEY : undefined;
        if (!apiKey) {
            throw new Error("API key is not available.");
        }
        const ai = new GoogleGenAI({ apiKey });
        
        const newChat = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: { systemInstruction: initialSystemPrompt }
        });
        setChat(newChat);
        setMessages([]);

        setIsLoading(true);
        newChat.sendMessage({ message: "Hola, listo para crear mi personaje."})
          .then(response => {
            const modelText = response.text || '';
            setMessages([{ role: 'model', text: cleanAiConversationalText(modelText), id: `model-init-${Date.now()}`}]);
          })
          .catch(err => {
            console.error("Error al iniciar chat IA:", err);
            setError("Error al conectar con el asistente IA.");
            setMessages([{ role: 'model', text: "Hubo un problema al iniciar. Intenta cerrar y abrir el chat.", id: `error-init-${Date.now()}`}]);
          })
          .finally(() => setIsLoading(false));

      } catch (err) {
        console.error("Error al iniciar chat IA:", err);
        setError(`Error al conectar con el asistente IA. ${err instanceof Error ? err.message : ''}`);
        setMessages([{ role: 'model', text: "No se pudo iniciar el asistente. Revisa la configuración.", id: `error-init-${Date.now()}`}]);
        setIsLoading(false);
      }
    } else if (!isOpen && chat) {
        setChat(null);
    }
  }, [isOpen, isMinimized, chat, currentCharacter]);

  useEffect(() => {
    if (isOpen && isMinimized) {
        setIsMinimized(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);


  const handleSendMessage = async () => {
    if (!userInput.trim() || !chat || isLoading) return;

    const userMsg: Message = { role: 'user', text: userInput, id: `user-${Date.now()}` };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = userInput;
    setUserInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await chat.sendMessage({ message: currentInput });
      
      const apiTextOutput = response.text; 
      const responseTextContent = typeof apiTextOutput === 'string' ? apiTextOutput : ''; 
      let aiFullResponseText = responseTextContent.trim(); 

      let updateJson: PartialCharacterRecursive | null = null;
      let conversationalText = aiFullResponseText;
      let systemActionProcessed = false;

      const jsonLinePrefix = "JSON_LINE: ";
      if (aiFullResponseText.startsWith(jsonLinePrefix)) {
          const firstNewlineIndex = aiFullResponseText.indexOf('\n');
          let jsonString;

          if (firstNewlineIndex !== -1) {
              jsonString = aiFullResponseText.substring(jsonLinePrefix.length, firstNewlineIndex).trim();
              conversationalText = aiFullResponseText.substring(firstNewlineIndex + 1).trim();
          } else {
              jsonString = aiFullResponseText.substring(jsonLinePrefix.length).trim();
              conversationalText = "¡Entendido! ¿Qué te gustaría hacer a continuación?";
          }

          try {
              const parsedJson = JSON.parse(jsonString);

              if (parsedJson.SYSTEM_ACTION === "REQUEST_IMAGE_GENERATION") {
                  if (onTriggerAiImageGeneration) {
                      onTriggerAiImageGeneration();
                  }
                  systemActionProcessed = true;
                  if (!conversationalText || conversationalText === "¡Entendido! ¿Qué te gustaría hacer a continuación?") {
                      conversationalText = "¡Entendido! Voy a generar una imagen para tu personaje. Esto podría tardar un momento...";
                  }
              } else {
                  const knownKeys = ["identity", "baseAttributes", "skills", "psychologicalTraits", "socialTraits", "beliefs", "priorities", "narrative", "aesthetics", "optionalFeatures", "isPublic"];
                  if (typeof parsedJson === 'object' && parsedJson !== null && Object.keys(parsedJson).some(k => knownKeys.includes(k))) {
                      updateJson = parsedJson as PartialCharacterRecursive;
                      
                      if (updateJson.optionalFeatures && updateJson.optionalFeatures.specialAbilities && Array.isArray(updateJson.optionalFeatures.specialAbilities)) {
                        const newAbilities = updateJson.optionalFeatures.specialAbilities.map((ab: any, index: number) => ({
                            id: ab.id || `new-ai-ability-${Date.now()}-${index}`, 
                            name: ab.name || 'Habilidad Desconocida',
                            description: ab.description || '',
                            category: ab.category || POWER_CATEGORIES[POWER_CATEGORIES.length - 1],
                            level: typeof ab.level === 'number' ? ab.level : 50,
                        }));
                        // For chat, we usually add to existing abilities or update if an ID matches.
                        // For simplicity here, let's assume the AI is instructed to add one at a time, so we can append.
                        // A more robust solution would merge based on ID if provided by AI, or append if ID is a placeholder.
                        // The current prompt asks for one at a time.
                        onApplyUpdate({ optionalFeatures: { specialAbilities: newAbilities } });

                      } else {
                        onApplyUpdate(updateJson);
                      }

                      if (!conversationalText || conversationalText === "¡Entendido! ¿Qué te gustaría hacer a continuación?") {
                          conversationalText = "¡Hecho! He actualizado la ficha. ¿Seguimos?";
                      }
                  } else {
                      console.warn("AI sent JSON_LINE: but content was not a valid update/action:", parsedJson);
                      if (!conversationalText || conversationalText === "¡Entendido! ¿Qué te gustaría hacer a continuación?") {
                          conversationalText = "Hmm, no estoy seguro de cómo procesar esa instrucción. ¿Podrías intentarlo de nuevo o ser más específico?";
                      }
                  }
              }
          } catch (parseError) {
              console.error("Failed to parse JSON from AI after JSON_LINE:", parseError, "Original JSON string:", jsonString);
              if (!conversationalText || conversationalText === "¡Entendido! ¿Qué te gustaría hacer a continuación?") {
                 conversationalText = "Parece que hubo un pequeño error en mi respuesta técnica. ¿Podemos intentarlo de nuevo?";
              }
          }
      }

      const cleanedConversationalText = cleanAiConversationalText(typeof conversationalText === 'string' ? conversationalText : '');

      if (cleanedConversationalText) {
          setMessages(prev => [...prev, { role: 'model', text: cleanedConversationalText, id: `model-${Date.now()}` }]);
      } else if (!systemActionProcessed && !updateJson && aiFullResponseText.startsWith(jsonLinePrefix)) {
           setMessages(prev => [...prev, { role: 'model', text: "Tuve un problema interpretando esa instrucción. ¿Podrías reformularla?", id: `model-error-${Date.now()}`}]);
      }


    } catch (err) {
      console.error("Error enviando mensaje a IA:", err);
      const errorMessage = `Error de comunicación con la IA. ${err instanceof Error ? err.message : String(err)}`;
      setError(errorMessage);
      setMessages(prev => [...prev, { role: 'model', text: `Lo siento, tuve un problema: ${errorMessage.substring(0,100)}...`, id: `error-${Date.now()}` }]);
    } finally {
      setIsLoading(false);
    }
  };


  if (!isOpen && isMinimized) return null;

  if (isMinimized && isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-[90]">
        <Button
            onClick={() => {
                setIsMinimized(false);
            }}
            variant="primary"
            size="lg"
            className="rounded-full !p-3.5 shadow-xl !w-14 !h-14 flex items-center justify-center transform hover:scale-110 active:scale-100"
            aria-label="Abrir Asistente Chat IA"
            title="Abrir Asistente Chat IA"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </Button>
      </div>
    );
  }


  return (
    <div className="fixed bottom-4 right-4 w-[380px] h-[calc(100vh-10rem)] max-h-[580px] bg-white dark:bg-neutral-800 shadow-2xl rounded-xl flex flex-col z-[90] border border-neutral-300 dark:border-neutral-700/80">
      <div className="flex items-center justify-between p-3.5 border-b border-neutral-200 dark:border-neutral-700">
        <h3 className="text-base font-semibold text-indigo-700 dark:text-indigo-400">Asistente de Creación IA</h3>
        <div className="flex items-center">
            <button
                onClick={() => setIsMinimized(true)}
                className="text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 p-1 mr-1 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700"
                aria-label="Minimizar chat"
                title="Minimizar chat"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            <button
                onClick={onClose}
                className="text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-300 p-1 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-700"
                aria-label="Cerrar chat"
                title="Cerrar chat"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
      </div>

      <div className="flex-grow p-4 space-y-3 overflow-y-auto custom-scrollbar">
        {messages.map((msg, index) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-2.5 rounded-xl text-sm shadow-sm
              ${msg.role === 'user' 
                ? 'bg-indigo-500 text-white rounded-br-none' 
                : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 rounded-bl-none'
              }
            `}>
              {msg.text.split('\n').map((line, i) => <p key={i} className={line.startsWith("JSON_LINE:") ? "hidden" : ""}>{line}</p>)}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
        {isLoading && messages.length > 0 && messages[messages.length-1].role === 'user' && (
          <div className="flex justify-start">
            <div className="max-w-[85%] p-2.5 rounded-xl text-sm bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 rounded-bl-none shadow-sm">
                <div className="flex items-center">
                    <div className="w-2 h-2 bg-neutral-400 rounded-full animate-pulse delay-75 mr-1"></div>
                    <div className="w-2 h-2 bg-neutral-400 rounded-full animate-pulse delay-150 mr-1"></div>
                    <div className="w-2 h-2 bg-neutral-400 rounded-full animate-pulse delay-300"></div>
                </div>
            </div>
          </div>
        )}
        {error && (
            <div className="p-2.5 rounded-xl text-sm bg-red-100 dark:bg-red-800/30 text-red-700 dark:text-red-300 shadow-sm border border-red-300 dark:border-red-600/50">
                <strong>Error:</strong> {error}
            </div>
        )}
      </div>

      <div className="p-3 border-t border-neutral-200 dark:border-neutral-700">
        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex items-center space-x-2">
          <Input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Escribe tu mensaje..."
            className="flex-grow !py-2 text-sm dark:bg-neutral-700"
            disabled={isLoading || !chat}
            aria-label="Mensaje para el asistente IA"
          />
          <Button type="submit" variant="primary" size="md" disabled={isLoading || !chat || !userInput.trim()} className="!px-3 !py-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </Button>
        </form>
      </div>
    </div>
  );
};