import React, { useState, useEffect } from 'react';
import type { Vacante } from '../types';
import { extractJobDetailsFromFile } from '../services/geminiService';
import { ArrowLeftIcon, SparklesIcon, UploadIcon } from './Iconos';
import Spinner from './Spinner';
import Notificacion from './Notificacion';

type VacanteFormState = Omit<Vacante, 'id' | 'cvsRecibidos' | 'candidatos' | 'estado'>;

interface CrearVacanteProps {
  onVacanteCreada: (vacante: VacanteFormState) => void;
  onVacanteEditada: (vacante: Vacante) => void;
  onCancel: () => void;
  vacanteToEdit?: Vacante | null;
}

const initialState: VacanteFormState = {
  titulo: '',
  departamento: '',
  descripcion: '',
  experienciaMinima: '',
  salario: '',
  competenciasTecnicas: [],
  competenciasBlandas: [],
  ubicacion: '',
  tipoContrato: '',
  nivelJerarquico: '',
};

const CrearVacante: React.FC<CrearVacanteProps> = ({ onVacanteCreada, onVacanteEditada, onCancel, vacanteToEdit }) => {
  const isEditMode = !!vacanteToEdit;
  const [formState, setFormState] = useState<VacanteFormState>(initialState);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  
  useEffect(() => {
    if (isEditMode && vacanteToEdit) {
      // Populate form with existing vacancy data for editing
      const { id, cvsRecibidos, candidatos, estado, ...editableData } = vacanteToEdit;
      setFormState(editableData);
    } else {
      // Reset form for creation
      setFormState(initialState);
    }
  }, [vacanteToEdit, isEditMode]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleCompetenciasChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value.split(',').map(c => c.trim()).filter(Boolean) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.titulo || !formState.departamento || !formState.descripcion) {
        setNotification({ type: 'error', message: 'Por favor, completa los campos obligatorios: Título, Departamento y Descripción.' });
        return;
    }

    if (isEditMode && vacanteToEdit) {
      onVacanteEditada({ ...vacanteToEdit, ...formState });
    } else {
      onVacanteCreada(formState);
    }
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setArchivo(event.target.files[0]);
    }
  };

  const handleAutofill = async () => {
    if (!archivo) {
      setNotification({ type: 'error', message: 'Por favor, selecciona un archivo con la descripción de la vacante.' });
      return;
    }

    setIsProcessing(true);
    setProcessingMessage('Extrayendo detalles de la vacante...');
    setNotification(null);
    try {
      const details = await extractJobDetailsFromFile(archivo);
      setFormState(prev => ({
        ...prev,
        ...details,
        competenciasTecnicas: details.competenciasTecnicas || [],
        competenciasBlandas: details.competenciasBlandas || [],
      }));
      setNotification({ type: 'success', message: '¡Formulario rellenado con IA!' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Ocurrió un error desconocido.";
      setNotification({ type: 'error', message: `Error al procesar el archivo: ${errorMessage}` });
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
      setArchivo(null);
      const fileInput = document.getElementById('job-file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    }
  };
  
  const inputStyles = "mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 text-base bg-white text-slate-900 placeholder:text-slate-400";


  return (
    <div className="max-w-4xl mx-auto">
      {notification && (
        <Notificacion 
            type={notification.type} 
            message={notification.message} 
            onClose={() => setNotification(null)}
        />
      )}
      <button onClick={onCancel} className="flex items-center text-base text-slate-600 hover:text-cyan-600 mb-6">
        <ArrowLeftIcon className="h-5 w-5 mr-1"/>
        Volver al Dashboard
      </button>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-4xl font-bold text-slate-900">{isEditMode ? 'Editar Vacante' : 'Crear Nueva Vacante'}</h2>
        <p className="text-lg text-slate-600 mt-2 mb-8">
            {isEditMode ? 'Modifica los detalles de la vacante.' : 'Rellena los detalles manualmente o sube un archivo para autocompletar con IA.'}
        </p>
        
        {!isEditMode && (
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-lg mb-8">
              <h3 className="text-xl font-semibold text-slate-800 mb-3">Autocompletar con IA</h3>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                  <label htmlFor="job-file-upload" className="flex-grow w-full cursor-pointer relative border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-cyan-500 transition-colors">
                      <UploadIcon className="mx-auto h-8 w-8 text-slate-400" />
                      <span className="mt-2 block text-base font-medium text-slate-600">
                          {archivo ? archivo.name : 'Sube la descripción de la vacante (.pdf, .txt, .md)'}
                      </span>
                      <input id="job-file-upload" name="job-file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.txt,.md" />
                  </label>
                  <button
                      onClick={handleAutofill}
                      disabled={isProcessing || !archivo}
                      className="w-full sm:w-auto flex items-center justify-center px-5 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 disabled:cursor-not-allowed"
                  >
                      {isProcessing ? <Spinner size="sm"/> : (
                          <>
                            <SparklesIcon className="h-5 w-5 mr-2" />
                            Rellenar Formulario
                          </>
                      )}
                  </button>
              </div>
              {isProcessing && <p className="text-center mt-4 text-slate-500 animate-pulse">{processingMessage}</p>}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="titulo" className="block text-base font-medium text-slate-700">Título de la Vacante <span className="text-red-500">*</span></label>
                    <input type="text" name="titulo" id="titulo" value={formState.titulo} onChange={handleChange} required className={inputStyles} />
                </div>
                 <div>
                    <label htmlFor="departamento" className="block text-base font-medium text-slate-700">Departamento <span className="text-red-500">*</span></label>
                    <input type="text" name="departamento" id="departamento" value={formState.departamento} onChange={handleChange} required className={inputStyles} />
                </div>
            </div>

            <div>
                <label htmlFor="descripcion" className="block text-base font-medium text-slate-700">Descripción <span className="text-red-500">*</span></label>
                <textarea name="descripcion" id="descripcion" rows={5} value={formState.descripcion} onChange={handleChange} required className={inputStyles}></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="experienciaMinima" className="block text-base font-medium text-slate-700">Experiencia Mínima</label>
                    <input type="text" name="experienciaMinima" id="experienciaMinima" value={formState.experienciaMinima} onChange={handleChange} className={inputStyles} placeholder="Ej: 5 años" />
                </div>
                <div>
                    <label htmlFor="salario" className="block text-base font-medium text-slate-700">Rango Salarial</label>
                    <input type="text" name="salario" id="salario" value={formState.salario} onChange={handleChange} className={inputStyles} placeholder="Ej: €50,000 - €70,000" />
                </div>
            </div>

            <div>
                <label htmlFor="competenciasTecnicas" className="block text-base font-medium text-slate-700">Competencias Técnicas</label>
                <input type="text" name="competenciasTecnicas" id="competenciasTecnicas" value={formState.competenciasTecnicas.join(', ')} onChange={handleCompetenciasChange} className={inputStyles} placeholder="Separadas por comas. Ej: React, TypeScript, Node.js" />
            </div>

            <div>
                <label htmlFor="competenciasBlandas" className="block text-base font-medium text-slate-700">Competencias Blandas</label>
                <input type="text" name="competenciasBlandas" id="competenciasBlandas" value={formState.competenciasBlandas.join(', ')} onChange={handleCompetenciasChange} className={inputStyles} placeholder="Separadas por comas. Ej: Comunicación, Liderazgo" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="ubicacion" className="block text-base font-medium text-slate-700">Ubicación</label>
                    <input type="text" name="ubicacion" id="ubicacion" value={formState.ubicacion} onChange={handleChange} className={inputStyles} placeholder="Ej: Remoto, Híbrido (Madrid)" />
                </div>
                <div>
                    <label htmlFor="tipoContrato" className="block text-base font-medium text-slate-700">Tipo de Contrato</label>
                    <input type="text" name="tipoContrato" id="tipoContrato" value={formState.tipoContrato} onChange={handleChange} className={inputStyles} placeholder="Ej: Indefinido" />
                </div>
                 <div>
                    <label htmlFor="nivelJerarquico" className="block text-base font-medium text-slate-700">Nivel Jerárquico</label>
                    <input type="text" name="nivelJerarquico" id="nivelJerarquico" value={formState.nivelJerarquico} onChange={handleChange} className={inputStyles} placeholder="Ej: Senior, Manager" />
                </div>
            </div>

            <div className="flex justify-end gap-4 pt-5 border-t border-slate-200">
                <button type="button" onClick={onCancel} className="px-5 py-2.5 border border-slate-300 rounded-md shadow-sm text-base font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500">
                    Cancelar
                </button>
                <button type="submit" className="px-5 py-2.5 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500">
                    {isEditMode ? 'Guardar Cambios' : 'Crear Vacante'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default CrearVacante;