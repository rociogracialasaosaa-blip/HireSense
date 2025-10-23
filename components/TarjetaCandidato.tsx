import React, { useState } from 'react';
import type { Candidato } from '../types';
import Modal from './Modal';
import { generateEmailSuggestion } from '../services/geminiService';
import { MailIcon, ClipboardIcon } from './Iconos';
import Notificacion from './Notificacion';


interface TarjetaCandidatoProps {
  candidato: Candidato;
  vacanteTitulo: string;
}

const getMatchColor = (match: number) => {
  if (match > 85) return 'bg-green-500';
  if (match > 65) return 'bg-yellow-500';
  return 'bg-red-500';
};

const TarjetaCandidato: React.FC<TarjetaCandidatoProps> = ({ candidato, vacanteTitulo }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailSuggestion, setEmailSuggestion] = useState('');
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [notification, setNotification] = useState<{ type: 'error'; message: string } | null>(null);


  const CompetencyTag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="inline-block bg-cyan-100 text-cyan-800 text-sm font-medium mr-2 mb-2 px-3 py-1 rounded-full">
      {children}
    </span>
  );

  const handleGenerateEmail = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsGeneratingEmail(true);
    setNotification(null);
    try {
      const suggestion = await generateEmailSuggestion(candidato, vacanteTitulo);
      setEmailSuggestion(suggestion);
      setIsEmailModalOpen(true);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Ocurrió un error desconocido.";
      setNotification({ type: 'error', message: `Error al generar el email: ${errorMessage}` });
    } finally {
      setIsGeneratingEmail(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(emailSuggestion).then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    });
  };

  return (
    <>
      {notification && (
        <Notificacion 
            type={notification.type} 
            message={notification.message} 
            onClose={() => setNotification(null)}
        />
      )}
      <div 
        className="bg-white rounded-lg shadow-md p-5 border border-slate-200 hover:shadow-lg hover:border-cyan-500 transition-all cursor-pointer h-full flex flex-col justify-between"
        onClick={() => setIsModalOpen(true)}
      >
        <div className="flex-grow">
            <div className="flex justify-between items-start mb-3">
                <h4 className="text-xl font-bold text-slate-800 truncate pr-2">{candidato.nombre}</h4>
                <div className="flex items-center space-x-2 flex-shrink-0">
                    <span className="text-base font-semibold text-slate-600">Match</span>
                    <div className={`w-16 text-center text-white text-base font-bold py-1 rounded-full ${getMatchColor(candidato.match)}`}>
                        {candidato.match}%
                    </div>
                </div>
            </div>
            <p className="text-base text-slate-500 mb-4 line-clamp-3">{candidato.motivo}</p>
        
            <p className="text-sm font-semibold text-slate-400 uppercase mb-2">Competencias Clave</p>
            <div className="line-clamp-2">
                {candidato.competenciasTecnicas.slice(0, 3).map(c => <CompetencyTag key={c}>{c}</CompetencyTag>)}
            </div>
        </div>
        
        {candidato.puntuacion >= 80 && (
            <div className="mt-5 pt-5 border-t border-slate-200">
                <button
                    onClick={handleGenerateEmail}
                    disabled={isGeneratingEmail}
                    className="w-full flex items-center justify-center px-4 py-2.5 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-400 transition-colors"
                >
                    {isGeneratingEmail ? (
                        <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-200 border-t-white mr-2"></div>
                            <span>Generando correo...</span>
                        </div>
                    ) : (
                        <>
                            <MailIcon className="h-5 w-5 mr-2" />
                            Sugerencia de Correo
                        </>
                    )}
                </button>
            </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Perfil de ${candidato.nombre}`}>
        <div className="text-base text-slate-600 space-y-5">
            <div className="grid grid-cols-2 gap-4">
                <div><strong>Email:</strong> {candidato.email}</div>
                <div><strong>Teléfono:</strong> {candidato.telefono}</div>
                <div><strong>Puntuación IA:</strong> <span className="font-bold text-xl text-cyan-700">{candidato.puntuacion}/100</span></div>
                <div><strong>Match con la oferta:</strong> <span className="font-bold text-xl text-cyan-700">{candidato.match}%</span></div>
            </div>
            
            <hr className="my-4"/>
            
            <div>
                <h5 className="font-semibold text-slate-800 mb-1">Resumen de Experiencia</h5>
                <p>{candidato.experiencia}</p>
            </div>

            <div>
                <h5 className="font-semibold text-slate-800 mb-1">Formación</h5>
                <p>{candidato.formacion}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                    <h5 className="font-semibold text-slate-800 mb-2">Competencias Técnicas</h5>
                    <div>{candidato.competenciasTecnicas.map(c => <CompetencyTag key={c}>{c}</CompetencyTag>)}</div>
                </div>
                <div>
                    <h5 className="font-semibold text-slate-800 mb-2">Competencias Blandas</h5>
                    <div>{candidato.competenciasBlandas.map(c => <CompetencyTag key={c}>{c}</CompetencyTag>)}</div>
                </div>
                 <div>
                    <h5 className="font-semibold text-slate-800 mb-2">Idiomas</h5>
                    <div>{candidato.idiomas.map(c => <CompetencyTag key={c}>{c}</CompetencyTag>)}</div>
                </div>
            </div>

            <hr className="my-4"/>

             <div>
                <h5 className="font-semibold text-slate-800 mb-1">Motivo de la Puntuación</h5>
                <p className="italic">"{candidato.motivo}"</p>
            </div>

             <div className="bg-cyan-50 border border-cyan-200 p-4 rounded-md">
                <h5 className="font-semibold text-cyan-800 mb-1">Recomendación de IA</h5>
                <p className="text-cyan-900">{candidato.recomendacion}</p>
            </div>
        </div>
      </Modal>

      <Modal isOpen={isEmailModalOpen} onClose={() => setIsEmailModalOpen(false)} title={`Sugerencia de correo para ${candidato.nombre}`}>
        <div className="space-y-4">
            <p className="text-base text-slate-600">
                Aquí tienes una sugerencia generada por IA. Puedes copiarla y adaptarla para contactar al candidato.
            </p>
            <textarea
                readOnly
                value={emailSuggestion}
                className="w-full h-80 p-3 font-mono text-base bg-slate-50 border border-slate-200 rounded-md focus:ring-0 focus:border-slate-300 resize-none"
                aria-label="Sugerencia de correo electrónico"
            />
            <div className="flex justify-end">
                <button
                    onClick={handleCopy}
                    className="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-cyan-600 hover:bg-cyan-700 disabled:bg-green-500 disabled:cursor-default"
                    disabled={copySuccess}
                >
                    <ClipboardIcon className="h-5 w-5 mr-2" />
                    {copySuccess ? '¡Copiado!' : 'Copiar al portapapeles'}
                </button>
            </div>
        </div>
      </Modal>
    </>
  );
};

export default TarjetaCandidato;