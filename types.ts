
export interface Vacante {
  id: string;
  titulo: string;
  departamento: string;
  estado: 'Activa' | 'Cerrada' | 'Pausada';
  cvsRecibidos: number;
  experienciaMinima: string;
  salario: string;
  competenciasTecnicas: string[];
  competenciasBlandas: string[];
  descripcion: string;
  ubicacion: string;
  tipoContrato: string;
  nivelJerarquico: string;
  candidatos?: Candidato[];
}

export interface Candidato {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  experiencia: string;
  formacion: string;
  competenciasTecnicas: string[];
  competenciasBlandas: string[];
  idiomas: string[];
  match: number;
  puntuacion: number;
  motivo: string;
  recomendacion: string;
}

export type Vista = 'dashboard' | 'crearVacante' | 'evaluarCandidatos' | 'rankingCandidatos';
