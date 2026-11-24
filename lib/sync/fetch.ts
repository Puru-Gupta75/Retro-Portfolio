import { getOctokit } from '@/utils/github';

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
  topics: string[];
  pushed_at: string;
  updated_at: string;
  html_url: string;
  owner: {
    login: string;
    avatar_url: string;
  };
}

/**
 * Fetches the authenticated user's own PUBLIC repositories.
 *
 * `visibility: 'public'` and `affiliation: 'owner'` are set explicitly. The
 * GitHub defaults (all visibilities; owner + collaborator + organisation
 * member) would publish private and third-party repositories. Use a
 * fine-grained, public-repositories-only token as a second guard.
 */
export async function fetchUserRepos(): Promise<GitHubRepo[]> {
  // Paginate: scope reconciliation treats an unlisted repo as out of scope, so a
  // truncated first page would wrongly withdraw older projects.
  const octokit = getOctokit();
  const repos = await octokit.paginate(octokit.repos.listForAuthenticatedUser, {
    visibility: 'public',
    affiliation: 'owner',
    sort: 'pushed',
    direction: 'desc',
    per_page: 100,
  });
  return repos as GitHubRepo[];
}

/**
 * Fetches the latest commit for a specific repository.
 */
export async function fetchLatestCommit(owner: string, repo: string) {
  try {
    const { data } = await getOctokit().repos.listCommits({
      owner,
      repo,
      per_page: 1,
    });
    return data[0];
  } catch (error) {
    console.error(`Failed to fetch commits for ${owner}/${repo}:`, error);
    return null;
  }
}

/**
 * Fetches recent events for a specific repository.
 */
export async function fetchRepoEvents(owner: string, repo: string) {
  try {
    const { data } = await getOctokit().activity.listRepoEvents({
      owner,
      repo,
      per_page: 10,
    });
    return data;
  } catch (error) {
    console.error(`Failed to fetch events for ${owner}/${repo}:`, error);
    return [];
  }
}
