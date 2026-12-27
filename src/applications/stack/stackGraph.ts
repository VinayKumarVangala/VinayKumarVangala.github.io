import { projects } from '@/data/projects';
import { skillGroups } from '@/data/skills';

/**
 * Project stack lines and the skills list name some technologies differently
 * ("Express" vs "Express.js", "AWS (IAM, EC2, S3)" vs "AWS"). This maps both to one name
 * so a technology is a single node in the map. Every edge comes from a project's stack line.
 */
const CANONICAL: Record<string, string> = {
  Express: 'Express.js',
  'AWS (IAM, EC2, S3)': 'AWS',
  'AWS (S3)': 'AWS',
  'Hugging Face Spaces': 'Hugging Face',
  'Hugging Face NLP Models': 'Hugging Face',
  'NoSQL (MongoDB)': 'MongoDB',
  ReactJS: 'React',
  'NLP Models': 'NLP',
  'NLP (text and image processing)': 'NLP',
};

export const canonicalTech = (name: string) => CANONICAL[name] ?? name;

export interface TechNode {
  id: string;
  kind: 'tech';
  label: string;
  projectIds: string[];
}

export interface ProjectNode {
  id: string;
  kind: 'project';
  label: string;
  techIds: string[];
}

export type GraphNode = TechNode | ProjectNode;

export interface GraphLink {
  source: string;
  target: string;
}

const techId = (name: string) => `tech:${canonicalTech(name)}`;
const projectId = (id: string) => `project:${id}`;

export const buildStackGraph = () => {
  const techs = new Map<string, TechNode>();
  const links: GraphLink[] = [];
  const projectNodes: ProjectNode[] = projects.map((project) => {
    const ids = Array.from(new Set(project.stack.map(techId)));
    for (const id of ids) {
      const tech = techs.get(id) ?? { id, kind: 'tech' as const, label: id.slice(5), projectIds: [] };
      tech.projectIds.push(projectId(project.id));
      techs.set(id, tech);
      links.push({ source: projectId(project.id), target: id });
    }
    return { id: projectId(project.id), kind: 'project', label: project.name, techIds: ids };
  });
  return { nodes: [...projectNodes, ...techs.values()] as GraphNode[], links };
};

/** Projects that list a skill from the resume skills section, by canonical name. */
export const projectsUsing = (skill: string) =>
  projects.filter((p) => p.stack.some((tech) => canonicalTech(tech) === canonicalTech(skill)));

export const skillCategories = skillGroups;
