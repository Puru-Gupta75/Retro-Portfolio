/**
 * Public project shape returned by /api/projects (see lib/server/publicDto.ts).
 * Visibility and ranking fields are applied server-side and are not included;
 * links are present only when the admin enabled them.
 */
export interface FirestoreProject {
  // Firestore doc id
  repoId: string;
  // GitHub-sourced
  name: string;
  description: string | null;
  url?: string;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  lastUpdated: string;
  // Manual / admin fields
  displayName: string;
  customDesc: string;
  tags: string[];
  category: string;
  isFeatured: boolean;
  repoUrl?: string;
  websiteUrl?: string;
  showRepoLink?: boolean;
  showWebsiteLink?: boolean;
  techStack: {
    frontend: string[];
    backend: string[];
    database: string[];
    other: string[];
  };
  features: string[];
  systemFlow: string;
  sortOrder: number;
  // Seed-only fields (present on seeded docs)
  id?: string;
  status?: string;
  longDescription?: string;
}
