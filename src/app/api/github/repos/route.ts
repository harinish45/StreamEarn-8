import { NextResponse } from 'next/server';
import { PRIVATE_GITHUB_REPOS } from '@/lib/github-private-repos';

export const dynamic = 'force-dynamic';

type GitHubRepo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  updated_at: string;
  language: string | null;
  private: boolean;
  archived: boolean;
  fork: boolean;
};

export async function GET() {
  const username = process.env.GITHUB_USERNAME || 'harinish45';
  const token = process.env.GITHUB_TOKEN || process.env.GITHUB_PAT || '';

  const endpoint = token
    ? 'https://api.github.com/user/repos?per_page=100&sort=updated&affiliation=owner'
    : `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'StreamEarn-Project-Command-Center',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(endpoint, {
      headers,
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const liveRepos = ((await response.json()) as GitHubRepo[]).map((repo) => ({
      id: String(repo.id),
      name: repo.name,
      url: repo.html_url,
      description: repo.description || '',
      updatedAt: repo.updated_at,
      language: repo.language || '',
      isPrivate: repo.private,
      isArchived: repo.archived,
      isFork: repo.fork,
    }));

    const seen = new Set(liveRepos.map((r) => r.name.toLowerCase()));
    const combined = token
      ? liveRepos
      : [...liveRepos, ...PRIVATE_GITHUB_REPOS.filter((r) => !seen.has(r.name.toLowerCase()))];

    combined.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    return NextResponse.json(combined, {
      headers: { 'Cache-Control': 'private, max-age=30, stale-while-revalidate=60' },
    });
  } catch {
    return NextResponse.json(
      { error: 'GitHub repositories are temporarily unavailable.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
