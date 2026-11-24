import { Octokit } from '@octokit/rest';

let client: Octokit | null = null;

/**
 * Returns the GitHub client, created on first use. Throws at request time,
 * not at import time, when GITHUB_TOKEN is missing, so builds don't need it.
 */
export function getOctokit(): Octokit {
  if (client) return client;
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not configured');
  client = new Octokit({ auth: token });
  return client;
}

/**
 * Checks remaining GitHub API rate limit.
 * Returns true if we have enough budget to proceed.
 */
export async function hasApiBudget(minRemaining = 100): Promise<boolean> {
  try {
    const { data } = await getOctokit().rateLimit.get();
    return data.resources.core.remaining > minRemaining;
  } catch (error) {
    console.error('Failed to check rate limit:', error);
    return false;
  }
}
