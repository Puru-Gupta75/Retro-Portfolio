/**
 * Client projects that have no public repository (content/external-projects.json).
 *
 * They live in the repository, not in Firestore, so the GitHub sync can never
 * touch or hide them, and changing them is a reviewed code change. Each entry
 * uses the same document shape as a synced project plus `client: true` and
 * labelled `liveLinks`. No repository links or IDs are published for them.
 */
import data from '../../content/external-projects.json' with { type: 'json' };

type Doc = Record<string, unknown>;

export const EXTERNAL_PROJECT_DOCS: readonly Doc[] = (data as Doc[]).map((doc) => ({ ...doc, client: true }));
