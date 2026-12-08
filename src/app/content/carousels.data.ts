import { TechId } from './models';

/**
 * Que tecnologias van en cada carrusel, y en que orden. Solo ids: los datos de cada una
 * (imagen, enlace, atribucion de marca) viven en `tech.catalog.ts`.
 */
export const EXPERTISE_TECH: readonly TechId[] = [
  'angular', 'typescript', 'nodejs', 'mongodb', 'bootstrap',
];

export const FURTHER_KNOWLEDGE_TECH: readonly TechId[] = [
  'kubernetes', 'rancher', 'jenkins', 'git', 'jira', 'dotnet', 'azureDevops',
  'react', 'vue', 'python',
];
