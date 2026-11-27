import resumeVersion from '@/generated/resume-version.json';

const base = import.meta.env.BASE_URL;
const versioned = (url: string, version: string) => (version ? `${url}?v=${version}` : url);

export const RESUME_FILENAME = 'Vinay-Kumar-Vangala-Resume.pdf';
export const resumeUrl = versioned(`${base}resume/${RESUME_FILENAME}`, resumeVersion.pdf);
export const resumePreviewUrl = versioned(`${base}resume/resume-preview.webp`, resumeVersion.preview);
export const wallpaperUrl = `${base}media/wallpaper.jpg`;

