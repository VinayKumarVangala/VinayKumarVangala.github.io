/* Core types shared across the workspace */

export type ThemeId = 'obsidian' | 'mist' | 'neon' | 'classic';

export type EngagementType =
  | 'Employment'
  | 'Internship'
  | 'Volunteering'
  | 'Leadership'
  | 'Community';

export type VerificationStatus =
  | 'Verified'
  | 'Derived'
  | 'Manually Configured'
  | 'Awaiting Owner Confirmation';

export interface Profile {
  name: string;
  email: string;
  headline: string;
  introduction: string;
  avatar?: string;
  socialLinks: SocialLink[];
  techInterests: string[];
  availability: {
    enabled: boolean; /* owner-configured; mock online status allowed */
    status: 'online' | 'away' | 'offline';
  };
}

export interface SocialLink {
  label: string;
  url: string;
  icon: string;
}

export interface ExperienceEntry {
  id: string;
  organization: string;
  role: string;
  type: EngagementType;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  links: Array<{ label: string; url: string }>;
  verification: VerificationStatus;
}

export interface Project {
  id: string;
  name: string;
  shortDescription: string;
  description?: string;
  problemStatement?: string;
  goals?: string[];
  features?: string[];
  architecture?: string;
  technologies: string[];
  category: string[];
  status?: 'active' | 'archived' | 'prototype';
  repoUrl: string;
  readmeUrl?: string;
  previewImage?: string;
  featured: boolean;
  displayOrder?: number;
  customTitle?: string;
  customDescription?: string;
  source: 'discovered' | 'curated';
  verification: VerificationStatus;
}

export interface WindowState {
  windowId: string;
  appId: string;
  title: string;
  position: { x: number; y: number };
  dimensions: { width: number; height: number };
  zIndex: number;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  previousPosition?: { x: number; y: number };
  previousDimensions?: { width: number; height: number };
}

export interface AppRegistration {
  id: string;
  title: string;
  icon: string;
  alias: string[];
  description: string;
  category: string;
  lazy: () => Promise<{ default: React.ComponentType<any> }>;
  singleton: boolean;
}
