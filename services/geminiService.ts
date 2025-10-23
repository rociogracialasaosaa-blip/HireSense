import { GoogleGenAI, Type, Part } from "@google/genai";
import type { Vacante, Candidato } from '../types';

// Per instructions, use process.env.API_KEY
// FIX: Initialize GoogleGenAI with named apiKey parameter
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper function to convert File to a GoogleGenAI Part
async function fileToGenerativePart(file: File): Promise<Part> {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      // remove the initial 'data:mime/type;base64,' part
      const base64Data = (reader.result as string).split(',')[1];
      resolve(base64Data);
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
}

// Type for the form state, which is a subset of the full Vacante
type VacanteFormState = Omit<Vacante, 'id' | 'cvsRecibidos' | 'candidatos' | 'estado'>;


// Function to extract job details from a file
export async function extractJobDetailsFromFile(file: File): Promise<VacanteFormState> {
  const filePart = await fileToGenerativePart(file);
  const prompt = `
    Analiza el siguiente documento de descripción de puesto de trabajo y extrae la información en formato JSON.
    El documento es:
  `;

  // FIX: Use gemini-2.5-flash model
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [{ parts: [ {text: prompt}, filePart] }],
    config: {
        responseMimeType: "application/json",
        // FIX: Define response schema for structured output
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                titulo: { type: Type.STRING, description: "El título del puesto de trabajo." },
                departamento: { type: Type.STRING, description: "El departamento al que pertenece la vacante." },
                descripcion: { type: Type.STRING, description: "Un resumen de la descripción del puesto." },
                experienciaMinima: { type: Type.STRING, description: "La experiencia mínima requerida, ej: '3 años'." },
                salario: { type: Type.STRING, description: "El rango salarial, ej: '€40,000 - €50,000'." },
                competenciasTecnicas: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Lista de competencias técnicas clave."
                },
                competenciasBlandas: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Lista de competencias blandas clave."
                },
                ubicacion: { type: Type.STRING, description: "La ubicación del trabajo (Remoto, Híbrido, etc.)." },
                tipoContrato: { type: Type.STRING, description: "El tipo de contrato (Indefinido, Temporal, etc.)." },
                nivelJerarquico: { type: Type.STRING, description: "El nivel jerárquico (Senior, Junior, Manager, etc.)." },
            },
        },
    }
  });

  // FIX: Extract text and parse JSON
  const text = response.text.trim();
  try {
      const parsed = JSON.parse(text);
      return parsed as VacanteFormState;
  } catch (e) {
      console.error("Error parsing JSON from Gemini:", text);
      throw new Error("No se pudo analizar la respuesta del modelo de IA.");
  }
}

// Type for the candidate evaluation result from AI
type CandidateEvaluationResult = Omit<Candidato, 'id'>;


// Function to evaluate a candidate's CV against a job description
export async function evaluarCandidatoConIA(vacante: Vacante, cvFile: File): Promise<CandidateEvaluationResult> {
  const cvPart = await fileToGenerativePart(cvFile);
  const vacanteString = JSON.stringify(vacante, (key, value) => (key === 'candidatos' ? undefined : value), 2);
  
  const prompt = `
    Eres un experto en Recursos Humanos. Evalúa el siguiente CV de un candidato en el contexto de la siguiente oferta de trabajo.
    
    OFERTA DE TRABAJO:
    ${vacanteString}

    CV DEL CANDIDATO:
  `;

  // FIX: Use gemini-2.5-flash model
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [{ parts: [{text: prompt}, cvPart] }],
    config: {
        responseMimeType: "application/json",
        // FIX: Define response schema for structured output
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                nombre: { type: Type.STRING, description: "Nombre completo del candidato." },
                email: { type: Type.STRING, description: "Email del candidato." },
                telefono: { type: Type.STRING, description: "Teléfono de contacto del candidato." },
                experiencia: { type: Type.STRING, description: "Resumen conciso de la experiencia relevante del candidato para esta vacante." },
                formacion: { type: Type.STRING, description: "Formación académica más relevante." },
                competenciasTecnicas: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Lista de competencias técnicas del candidato que coinciden con la oferta."
                },
                competenciasBlandas: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Lista de competencias blandas del candidato que se pueden inferir del CV."
                },
                idiomas: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Lista de idiomas y nivel (ej: 'Inglés C1')."
                },
                match: {
                    type: Type.NUMBER,
                    description: "Porcentaje de coincidencia (0-100) del candidato con la oferta, basado en un análisis objetivo."
                },
                puntuacion: {
                    type: Type.NUMBER,
                    description: "Puntuación general (0-100) que le darías a este candidato para el puesto."
                },
                motivo: {
                    type: Type.STRING,
                    description: "Un breve párrafo explicando el porqué de la puntuación y el nivel de match."
                },
                recomendacion: {
                    type: Type.STRING,
                    description: "Una recomendación clara sobre el siguiente paso a seguir con este candidato (ej: 'Contactar para entrevista', 'Rechazar', 'Considerar para otro puesto')."
                },
            },
        },
    }
  });

  // FIX: Extract text and parse JSON
  const text = response.text.trim();
  try {
    const parsed = JSON.parse(text);
    return parsed as CandidateEvaluationResult;
  } catch (e) {
    console.error("Error parsing JSON from Gemini:", text);
    throw new Error("No se pudo analizar la respuesta del modelo de IA para la evaluación del candidato.");
  }
}

// Function to generate an email suggestion
export async function generateEmailSuggestion(candidato: Candidato, jobTitle: string): Promise<string> {
  const candidatoDetails = JSON.stringify({
    nombre: candidato.nombre,
    email: candidato.email,
    experiencia: candidato.experiencia,
    competenciasClave: [...candidato.competenciasTecnicas, ...candidato.competenciasBlandas].slice(0, 5)
  }, null, 2);

  const prompt = `
    Actúa como un experto redactor de correos de RRHH. Tu tarea es redactar un borrador de correo electrónico para contactar a un candidato muy prometedor.

    **Contexto:**
    - Vacante: "${jobTitle}"
    - Datos del Candidato:
      ${candidatoDetails}

    **Instrucciones:**
    1.  **Personalización:** El correo debe ser muy personalizado. Menciona específicamente algún detalle de su experiencia o una de sus competencias clave para demostrar que has leído su perfil con atención.
    2.  **Tono:** Usa un tono profesional pero cercano y entusiasta. El objetivo es que el candidato se sienta valorado.
    3.  **Objetivo:** El propósito del correo es despertar su interés en la vacante de "${jobTitle}" y proponer una breve llamada o entrevista para conversar sobre su perfil y la oportunidad.
    4.  **Estructura:**
        -   **Asunto:** Crea un asunto atractivo y claro, como "Oportunidad como ${jobTitle} | Conversación sobre tu perfil".
        -   **Cuerpo:**
            -   Preséntate brevemente (de forma genérica, sin nombre de empresa).
            -   Menciona que has revisado su perfil y estás impresionado (haciendo referencia al detalle personalizado).
            -   Conecta su perfil con la vacante.
            -   Invítale a una breve charla para explorar la sinergia.
            -   Sugiere los siguientes pasos (por ejemplo, preguntar por su disponibilidad).
    5.  **Formato de Salida:** Devuelve únicamente el texto completo del correo, incluyendo el "Asunto:". No añadas explicaciones, introducciones ni despedidas como "Aquí tienes el borrador:".
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [{ parts: [{ text: prompt }] }],
    config: {
        temperature: 0.7,
    }
  });

  return response.text.trim();
}