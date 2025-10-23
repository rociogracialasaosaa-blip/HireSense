import React, { useState, useCallback } from 'react';
import type { Vacante, Vista } from './types';
import { VACANTES_DUMMY } from './constants';
import Dashboard from './components/Dashboard';
import CrearVacante from './components/CrearVacante';
import EvaluarCandidatos from './components/EvaluarCandidatos';
import RankingCandidatos from './components/RankingCandidatos';
import { LogoIcon } from './components/Iconos';

function App() {
  const [vista, setVista] = useState<Vista>('dashboard');
  const [vacantes, setVacantes] = useState<Vacante[]>(VACANTES_DUMMY);
  const [vacanteSeleccionada, setVacanteSeleccionada] = useState<Vacante | null>(null);

  const handleNavigate = (nuevaVista: Vista, vacante?: Vacante) => {
    setVista(nuevaVista);
    if (vacante) {
      setVacanteSeleccionada(vacante);
    } else {
      setVacanteSeleccionada(null);
    }
  };
  
  const handleCrearVacante = (nuevaVacante: Omit<Vacante, 'id' | 'cvsRecibidos' | 'candidatos' | 'estado'>) => {
    const vacanteCompleta: Vacante = {
      ...nuevaVacante,
      id: Date.now().toString(),
      cvsRecibidos: 0,
      estado: 'Activa',
      candidatos: [],
    };
    setVacantes(prev => [vacanteCompleta, ...prev]);
    handleNavigate('dashboard');
  };

  const handleUpdateVacante = (updatedVacante: Vacante) => {
    setVacantes(prev => prev.map(v => v.id === updatedVacante.id ? updatedVacante : v));
    handleNavigate('dashboard');
  };

  const handleDeleteVacante = (vacanteId: string) => {
    setVacantes(prev => prev.filter(v => v.id !== vacanteId));
  };

  const renderContent = () => {
    switch (vista) {
      case 'crearVacante':
        return <CrearVacante 
                  onVacanteCreada={handleCrearVacante} 
                  onVacanteEditada={handleUpdateVacante}
                  vacanteToEdit={vacanteSeleccionada}
                  onCancel={() => handleNavigate('dashboard')} 
                />;
      case 'evaluarCandidatos':
        if (vacanteSeleccionada) {
          return <EvaluarCandidatos vacante={vacanteSeleccionada} setVacantes={setVacantes} onNavigate={handleNavigate} />;
        }
        return <Dashboard vacantes={vacantes} onNavigate={handleNavigate} onDeleteVacante={handleDeleteVacante} />;
      case 'rankingCandidatos':
        if (vacanteSeleccionada) {
          return <RankingCandidatos vacante={vacanteSeleccionada} onNavigate={handleNavigate} />;
        }
        return <Dashboard vacantes={vacantes} onNavigate={handleNavigate} onDeleteVacante={handleDeleteVacante} />;
      case 'dashboard':
      default:
        return <Dashboard vacantes={vacantes} onNavigate={handleNavigate} onDeleteVacante={handleDeleteVacante} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleNavigate('dashboard')}>
              <LogoIcon className="h-9 w-9 text-cyan-600" />
              <h1 className="text-3xl font-bold text-slate-800">HireSense</h1>
            </div>
            <div className="flex items-center space-x-4">
               <span className="text-base text-slate-500 hidden sm:block">Tu asistente de RRHH inteligente</span>
            </div>
          </div>
        </nav>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {renderContent()}
      </main>
      <footer className="text-center py-6 text-slate-500 text-base">
        <p>&copy; {new Date().getFullYear()} Rocío Gracia Lasaosa. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}

export default App;