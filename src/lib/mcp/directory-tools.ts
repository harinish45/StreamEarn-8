import { getD1 } from '@/lib/cf/d1';
import { currentAIDirectory } from '@/lib/current-ai-directory';
import { currentAIAdditions } from '@/lib/current-ai-additions';
import { initialLinks } from '@/lib/resource-data';
import { earningOpportunities } from '@/lib/data';
import { isSchedulerCategory, type SchedulerCategory } from '@/lib/scheduler-categories';

const matches = (haystack: string, query: string) => haystack.toLowerCase().includes(query.toLowerCase());

export function listAiTools(query?: string, limit = 50) {
  const categories = [...currentAIDirectory, ...currentAIAdditions];
  const rows = categories.flatMap((category) =>
    category.tools.map((tool) => ({ category: category.name, name: tool.name, url: tool.url, summary: tool.summary, tags: tool.tags, featured: Boolean(tool.featured) })),
  );
  const filtered = query ? rows.filter((r) => matches(`${r.name} ${r.summary} ${r.tags.join(' ')} ${r.category}`, query)) : rows;
  return filtered.slice(0, Math.max(1, Math.min(limit, 200)));
}

export function listResources(query?: string, limit = 50) {
  const filtered = query ? initialLinks.filter((r) => matches(`${r.title} ${r.description || ''} ${r.tags.join(' ')}`, query)) : initialLinks;
  return filtered.slice(0, Math.max(1, Math.min(limit, 200))).map((r) => ({ id: r.id, title: r.title, url: r.url, description: r.description, tags: r.tags }));
}

export function listEarningPlatforms(query?: string, limit = 50) {
  const rows = earningOpportunities.flatMap((category) =>
    category.opportunities?.map((o: { title?: string; description?: string; link?: string; tags?: string[] }) => ({
      category: category.name,
      title: o.title,
      description: o.description,
      link: o.link,
      tags: o.tags || [],
    })) || [],
  );
  const filtered = query ? rows.filter((r) => matches(`${r.title} ${r.description || ''} ${(r.tags || []).join(' ')} ${r.category}`, query)) : rows;
  return filtered.slice(0, Math.max(1, Math.min(limit, 200)));
}

export async function listSchedulerFeed(category: string, limit = 50) {
  if (!isSchedulerCategory(category)) {
    throw new Error('Invalid category. Expected one of: ai_news, internships, scholarships, earnings.');
  }
  const { results } = await getD1()
    .prepare(
      `SELECT id, category, title, description, source, url, published_at, created_at
       FROM scheduler_items
       WHERE category = ? AND archived_at IS NULL
       ORDER BY created_at DESC
       LIMIT ?`,
    )
    .bind(category satisfies SchedulerCategory, Math.max(1, Math.min(limit, 100)))
    .all();
  return results || [];
}
