import React, { useState } from 'react';
import type { Vacante, Candidato, Vista } from '../types';
import { evaluarCandidatoConIA } from '../services/geminiService';
import { ArrowLeftIcon, UploadIcon, SparklesIcon } from './Iconos';
import Spinner from './Spinner';
import Notificacion from './Notificacion';
import TarjetaCandidato from './TarjetaCandidato';

interface EvaluarCandidatosProps {
  vacante: Vacante;
  setVacantes: React.Dispatch<React.SetStateAction<Vacante[]>>;
  onNavigate: (vista: Vista, vacante?: Vacante) => void;
}

const EvaluarCandidatos: React.FC<EvaluarCandidatosProps> = ({ vacante, setVacantes, onNavigate }) => {
  const [archivos, setArchivos] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setArchivos(Array.from(event.target.files));
    }
  };

  const handleEvaluar = async () => {
    if (archivos.length === 0) {
      setNotification({ type: 'error', message: 'Por favor, selecciona al menos un archivo de CV.' });
      return;
    }
    
    setIsProcessing(true);
    setNotification(null);

    const resultadosExitosos: Candidato[] = [];
    const resultadosFallidos = [];

    for (const archivo of archivos) {
        try {
            setProcessingMessage(`Analizando CV de ${archivo.name}...`);
            const candidatoEvaluado = await evaluarCandidatoConIA(vacante, archivo);
            resultadosExitosos.push({ ...candidatoEvaluado, id: `${Date.now()}-${Math.random()}` });
        } catch (error) {
            console.error(`Error procesando el archivo ${archivo.name}:`, error);
            resultadosFallidos.push({ fileName: archivo.name, message: error instanceof Error ? error.message : "Error desconocido" });
        }
    }

    if (resultadosExitosos.length > 0) {
        setVacantes(prevVacantes =>
            prevVacantes.map(v =>
              v.id === vacante.id
                ? { ...v, candidatos: [...(v.candidatos || []), ...resultadosExitosos], cvsRecibidos: v.cvsRecibidos + archivos.length }
                : v
            )
        );
    }
    
    if (resultadosFallidos.length > 0) {
        setNotification({ type: 'error', message: `${resultadosFallidos.length} CV(s) no pudieron ser evaluados. Revisa la consola.` });
    } else {
        setNotification({ type: 'success', message: `${resultadosExitosos.length} CV(s) evaluados con éxito.` });
    }
    
    setArchivos([]);
    setProcessingMessage('');
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
    
    setIsProcessing(false);
  };


  return (
    <div className="max-w-7xl mx-auto">
      {notification && (
        <Notificacion 
            type={notification.type} 
            message={notification.message} 
            onClose={() => setNotification(null)}
        />
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
            <button onClick={() => onNavigate('dashboard')} className="flex items-center text-base text-slate-600 hover:text-cyan-600 mb-2">
                <ArrowLeftIcon className="h-5 w-5 mr-1"/>
                Volver al Dashboard
            </button>
            <h2 className="text-4xl font-bold text-slate-900">Evaluar Candidatos</h2>
            <p className="text-xl text-slate-600 mt-1">Para la vacante: <span className="font-semibold text-cyan-700">{vacante.titulo}</span></p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-10">
        <h3 className="text-2xl font-semibold text-slate-800 mb-4">Subir nuevos CVs</h3>
        <div className="flex flex-col md:flex-row items-center gap-4">
            <label htmlFor="file-upload" className="w-full md:w-auto flex-grow cursor-pointer relative border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-cyan-500 transition-colors">
                <UploadIcon className="mx-auto h-12 w-12 text-slate-400" />
                <span className="mt-2 block text-base font-medium text-slate-600">
                    {archivos.length > 0 ? `${archivos.length} archivo(s) seleccionado(s)` : 'Arrastra y suelta los CVs aquí o haz click para seleccionar'}
                </span>
                <input id="file-upload" name="file-upload" type="file" multiple className="sr-only" onChange={handleFileChange} accept=".pdf,.txt,.md" />
            </label>
            <button
                onClick={handleEvaluar}
                disabled={isProcessing || archivos.length === 0}
                className="w-full md:w-auto flex items-center justify-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
                {isProcessing ? (
                    <Spinner size="sm"/>
                ) : (
                    <>
                        <SparklesIcon className="h-5 w-5 mr-2" />
                        Evaluar con IA
                    </>
                )}
            </button>
        </div>
        {isProcessing && <p className="text-center mt-4 text-slate-500 animate-pulse">{processingMessage}</p>}
      </div>
      
      <div>
        <h3 className="text-3xl font-bold text-slate-900 mb-6">Candidatos Evaluados ({vacante.candidatos?.length || 0})</h3>
         {vacante.candidatos && vacante.candidatos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {vacante.candidatos.map(candidato => (
                    <TarjetaCandidato key={candidato.id} candidato={candidato} vacanteTitulo={vacante.titulo} />
                ))}
            </div>
         ) : (
            <div className="text-center py-10 bg-white rounded-lg shadow-inner border border-slate-200">
                <h4 className="text-lg font-semibold text-slate-700">Aún no se han evaluado candidatos.</h4>
                <p className="text-slate-500 mt-1">Sube uno o más CVs para comenzar.</p>
            </div>
         )}
      </div>

    </div>
  );
};

export default EvaluarCandidatos;