import React, { useMemo } from 'react';
import type { Vacante, Vista } from '../types';
import TarjetaCandidato from './TarjetaCandidato';
import { ArrowLeftIcon } from './Iconos';

interface RankingCandidatosProps {
  vacante: Vacante;
  onNavigate: (vista: Vista, vacante?: Vacante) => void;
}

const RankingCandidatos: React.FC<RankingCandidatosProps> = ({ vacante, onNavigate }) => {
  const rankedCandidatos = useMemo(() => {
    return (vacante.candidatos || []).slice().sort((a, b) => b.puntuacion - a.puntuacion);
  }, [vacante.candidatos]);

  return (
    <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
            <div>
                <button onClick={() => onNavigate('dashboard')} className="flex items-center text-base text-slate-600 hover:text-cyan-600 mb-2">
                    <ArrowLeftIcon className="h-5 w-5 mr-1"/>
                    Volver al Dashboard
                </button>
                <h2 className="text-4xl font-bold text-slate-900">Ranking de Candidatos</h2>
                <p className="text-xl text-slate-600 mt-1">Para la vacante: <span className="font-semibold text-cyan-700">{vacante.titulo}</span></p>
            </div>
             <button 
                onClick={() => onNavigate('evaluarCandidatos', vacante)} 
                className="mt-4 sm:mt-0 px-5 py-2.5 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
            >
                Evaluar más CVs
            </button>
        </div>

      {rankedCandidatos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {rankedCandidatos.map((candidato, index) => (
            <div key={candidato.id} className="relative">
              <div className="absolute -top-3 -left-3 z-10 bg-cyan-600 text-white font-bold rounded-full h-10 w-10 flex items-center justify-center shadow-lg text-lg">
                #{index + 1}
              </div>
              <TarjetaCandidato candidato={candidato} vacanteTitulo={vacante.titulo} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-slate-800">No hay candidatos para esta vacante todavía.</h3>
          <p className="text-base text-slate-500 mt-2">Empieza por evaluar algunos CVs para ver el ranking.</p>
        </div>
      )}
    </div>
  );
};

export default RankingCandidatos;