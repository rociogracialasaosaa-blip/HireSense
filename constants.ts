
import type { Vacante } from './types';

export const VACANTES_DUMMY: Vacante[] = [
  {
    id: '1',
    titulo: 'Desarrollador Frontend Senior',
    departamento: 'Tecnología',
    estado: 'Activa',
    cvsRecibidos: 15,
    experienciaMinima: '5 años',
    salario: '€50,000 - €70,000',
    competenciasTecnicas: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js'],
    competenciasBlandas: ['Comunicación', 'Trabajo en equipo', 'Resolución de problemas'],
    descripcion: 'Buscamos un desarrollador Frontend con experiencia para unirse a nuestro equipo de producto.',
    ubicacion: 'Remoto',
    tipoContrato: 'Indefinido',
    nivelJerarquico: 'Senior',
    candidatos: [
        {
            id: 'c1',
            nombre: 'Elena Rodriguez',
            email: 'elena.r@example.com',
            telefono: '+34 611 22 33 44',
            experiencia: '6 años de experiencia con React y TypeScript en startups de alto crecimiento.',
            formacion: 'Grado en Ingeniería Informática',
            competenciasTecnicas: ['React', 'TypeScript', 'GraphQL', 'Jest'],
            competenciasBlandas: ['Liderazgo', 'Comunicación asertiva'],
            idiomas: ['Español', 'Inglés C1'],
            match: 95,
            puntuacion: 92,
            motivo: 'Excelente coincidencia de competencias técnicas y experiencia relevante.',
            recomendacion: 'Contactar para entrevista técnica inmediatamente.'
        },
        {
            id: 'c2',
            nombre: 'Carlos Vega',
            email: 'carlos.v@example.com',
            telefono: '+34 655 88 77 66',
            experiencia: '4 años desarrollando aplicaciones web con Angular. Interesado en cambiar a React.',
            formacion: 'Máster en Desarrollo de Software',
            competenciasTecnicas: ['Angular', 'TypeScript', 'NgRx'],
            competenciasBlandas: ['Adaptabilidad', 'Aprendizaje rápido'],
            idiomas: ['Español', 'Inglés B2'],
            match: 60,
            puntuacion: 65,
            motivo: 'Falta experiencia directa con React, pero muestra una base sólida en TypeScript y ganas de aprender.',
            recomendacion: 'Considerar para una posición junior o una prueba técnica de React.'
        }
    ]
  },
  {
    id: '2',
    titulo: 'Diseñador UX/UI',
    departamento: 'Diseño',
    estado: 'Activa',
    cvsRecibidos: 8,
    experienciaMinima: '3 años',
    salario: '€40,000 - €55,000',
    competenciasTecnicas: ['Figma', 'Adobe XD', 'User Research'],
    competenciasBlandas: ['Empatía', 'Creatividad', 'Atención al detalle'],
    descripcion: 'Necesitamos un diseñador UX/UI para mejorar la experiencia de nuestras aplicaciones móviles.',
    ubicacion: 'Híbrido (Madrid)',
    tipoContrato: 'Indefinido',
    nivelJerarquico: 'Intermedio',
    candidatos: []
  },
  {
    id: '3',
    titulo: 'Product Manager',
    departamento: 'Producto',
    estado: 'Pausada',
    cvsRecibidos: 25,
    experienciaMinima: '4 años',
    salario: '€60,000 - €80,000',
    competenciasTecnicas: ['Agile', 'Scrum', 'JIRA', 'Roadmapping'],
    competenciasBlandas: ['Visión estratégica', 'Liderazgo', 'Negociación'],
    descripcion: 'Liderar el desarrollo de nuestro nuevo producto SaaS desde la concepción hasta el lanzamiento.',
    ubicacion: 'Remoto',
    tipoContrato: 'Indefinido',
    nivelJerarquico: 'Senior',
    candidatos: []
  },
];
