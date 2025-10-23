import React, { useState } from 'react';
import type { Vacante, Vista } from '../types';
import { PlusIcon, ChartBarIcon, SearchIcon, PencilIcon, TrashIcon } from './Iconos';
import Modal from './Modal';


interface DashboardProps {
  vacantes: Vacante[];
  onNavigate: (vista: Vista, vacante?: Vacante) => void;
  onDeleteVacante: (vacanteId: string) => void;
}

const getStatusColor = (estado: Vacante['estado']) => {
  switch (estado) {
    case 'Activa':
      return 'bg-green-100 text-green-800';
    case 'Pausada':
      return 'bg-yellow-100 text-yellow-800';
    case 'Cerrada':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-slate-100 text-slate-800';
  }
};

const Dashboard: React.FC<DashboardProps> = ({ vacantes, onNavigate, onDeleteVacante }) => {
  const [showDeleteModal, setShowDeleteModal] = useState<Vacante | null>(null);

  const handleDeleteConfirm = () => {
    if (showDeleteModal) {
      onDeleteVacante(showDeleteModal.id);
      setShowDeleteModal(null);
    }
  };

  const actionsButtons = (
    <div className="bg-slate-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
      <button
        type="button"
        className="inline-flex w-full justify-center rounded-md bg-red-600 px-4 py-2 text-base font-semibold text-white shadow-sm hover:bg-red-500 sm:ml-3 sm:w-auto"
        onClick={handleDeleteConfirm}
      >
        Eliminar
      </button>
      <button
        type="button"
        className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-4 py-2 text-base font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto"
        onClick={() => setShowDeleteModal(null)}
      >
        Cancelar
      </button>
    </div>
  );

  return (
    <>
      <Modal
        isOpen={!!showDeleteModal}
        onClose={() => setShowDeleteModal(null)}
        title="Confirmar Eliminación"
        actions={actionsButtons}
      >
        <p className="text-base text-slate-600">
          ¿Estás seguro de que quieres eliminar la vacante "<strong>{showDeleteModal?.titulo}</strong>"? Esta acción no se puede deshacer.
        </p>
      </Modal>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10">
          <div>
            <h2 className="text-4xl font-bold text-slate-900">Panel de Vacantes</h2>
            <p className="mt-2 text-lg text-slate-600">Gestiona tus procesos de selección de forma eficiente.</p>
          </div>
          <button
            onClick={() => onNavigate('crearVacante')}
            className="mt-4 sm:mt-0 flex items-center justify-center px-5 py-2.5 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Crear Nueva Vacante
          </button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <ul role="list" className="divide-y divide-slate-200">
            {vacantes.map((vacante) => (
              <li key={vacante.id} className="group hover:bg-slate-50 px-4 py-5 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                      <p className="font-semibold text-lg text-cyan-700 truncate">{vacante.titulo}</p>
                      <p className="mt-1 flex items-center text-base text-slate-500">
                        {vacante.departamento} | {vacante.nivelJerarquico}
                      </p>
                  </div>
                  
                  <div className="flex-shrink-0 ml-5 flex items-center space-x-4">
                      <div className="hidden sm:flex flex-col items-end">
                            <p className={`px-2.5 py-0.5 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusColor(vacante.estado)}`}>
                              {vacante.estado}
                          </p>
                          <p className="mt-1 text-base text-slate-500">{vacante.candidatos?.length || 0} / {vacante.cvsRecibidos} CVs</p>
                      </div>
                      <button
                          onClick={() => onNavigate('evaluarCandidatos', vacante)}
                          className="p-2 rounded-full text-slate-500 hover:bg-slate-200 hover:text-cyan-600 transition-colors"
                          title="Evaluar Candidatos"
                      >
                          <SearchIcon className="h-6 w-6" />
                      </button>
                      <button
                          onClick={() => onNavigate('rankingCandidatos', vacante)}
                          className="p-2 rounded-full text-slate-500 hover:bg-slate-200 hover:text-cyan-600 transition-colors"
                          title="Ver Ranking"
                      >
                          <ChartBarIcon className="h-6 w-6" />
                      </button>
                       <button
                          onClick={() => onNavigate('crearVacante', vacante)}
                          className="p-2 rounded-full text-slate-500 hover:bg-slate-200 hover:text-cyan-600 transition-colors"
                          title="Editar Vacante"
                      >
                          <PencilIcon className="h-6 w-6" />
                      </button>
                       <button
                          onClick={() => setShowDeleteModal(vacante)}
                          className="p-2 rounded-full text-slate-500 hover:bg-red-100 hover:text-red-600 transition-colors"
                          title="Eliminar Vacante"
                      >
                          <TrashIcon className="h-6 w-6" />
                      </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default Dashboard;