import { NextResponse } from 'next/server';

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
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'StreamEarn-Project-Command-Center' },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const repos = ((await response.json()) as GitHubRepo[])
      .filter((repo) => !repo.archived && !repo.fork)
      .map((repo) => ({
        id: String(repo.id),
        name: repo.name,
        url: repo.html_url,
        description: repo.description || '',
        updatedAt: repo.updated_at,
        language: repo.language || '',
      }));
    return NextResponse.json(repos, {
      headers: { 'Cache-Control': 'private, max-age=30, stale-while-revalidate=60' },
    });
  } catch {
    return NextResponse.json(
      { error: 'GitHub repositories are temporarily unavailable.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
