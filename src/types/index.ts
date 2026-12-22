export type Project = {
  index: string;
  slug: string;
  name: string;
  repo: string;
  summary: string;
  stack: string[];
  liveUrl?: string;
  repoUrl: string;
  /** Social preview image set on the GitHub repo (Settings, General, Social preview). */
  image?: string;
  preview?: string;
  stars?: number;
  pushedAt?: string;
};