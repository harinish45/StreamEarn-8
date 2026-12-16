import { requireSession } from '@/lib/cf/auth';
import { getD1, nowIso, parseJsonArray } from '@/lib/cf/d1';

export type ProjectStatus = 'idea' | 'planning' | 'in-progress' | 'blocked' | 'testing' | 'completed' | 'archived';
export type ProjectPriority = 'P0' | 'P1' | 'P2' | 'P3';
export type Project = {
  id: string;
  name: string;
  description: string;
  people: string[];
  organization: string;
  role: string;
  priority: ProjectPriority;
  status: ProjectStatus;
  progress: number;
  startDate?: string;
  targetDate?: string;
  phase: string;
  techStack: string[];
  repository?: string;
  liveUrl?: string;
  nextAction: string;
  blockers: string[];
  notes: string[];
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
};
export type Idea = { id: string; name: string; description: string; created_at: string; updated_at: string };

function fromRow(r: Record<string, unknown>, people: string[] = []): Project {
  return {
    id: String(r.id),
    name: String(r.name || ''),
    description: String(r.description || ''),
    people,
    organization: String(r.organization || ''),
    role: String(r.role || ''),
    priority: (r.priority as ProjectPriority) || 'P2',
    status: (r.status as ProjectStatus) || 'planning',
    progress: Number(r.progress || 0),
    startDate: typeof r.start_date === 'string' && r.start_date ? r.start_date : undefined,
    targetDate: typeof r.target_date === 'string' && r.target_date ? r.target_date : undefined,
    phase: String(r.phase || ''),
    techStack: parseJsonArray<string>(r.tech_stack),
    repository: typeof r.repository === 'string' && r.repository ? r.repository : undefined,
    liveUrl: typeof r.live_url === 'string' && r.live_url ? r.live_url : undefined,
    nextAction: String(r.next_action || ''),
    blockers: parseJsonArray<string>(r.blockers),
    notes: parseJsonArray<string>(r.notes),
    createdAt: String(r.created_at || ''),
    updatedAt: String(r.updated_at || ''),
    archivedAt: typeof r.archived_at === 'string' && r.archived_at ? r.archived_at : undefined,
  };
}

export async function listProjects(): Promise<Project[]> {
  const { userId } = await requireSession();
  const db = getD1();
  const { results } = await db
    .prepare(
      `SELECT id, name, description, organization, role, priority, status, progress,
              start_date, target_date, phase, tech_stack, repository, live_url,
              next_action, blockers, notes, created_at, updated_at, archived_at
       FROM projects
       WHERE owner_id = ?
       ORDER BY updated_at DESC`,
    )
    .bind(userId)
    .all<Record<string, unknown>>();
  return (results || []).map((r) => fromRow(r, []));
}

export async function addProject(p: Project): Promise<Project> {
  const { userId } = await requireSession();
  const db = getD1();
  await db
    .prepare(
      `INSERT INTO projects (
        id, owner_id, name, description, organization, role, priority, status, progress,
        start_date, target_date, phase, tech_stack, repository, live_url,
        next_action, blockers, notes, created_at, updated_at, archived_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      p.id,
      userId,
      p.name,
      p.description,
      p.organization,
      p.role,
      p.priority,
      p.status,
      p.progress,
      p.startDate || null,
      p.targetDate || null,
      p.phase,
      JSON.stringify(p.techStack || []),
      p.repository || '',
      p.liveUrl || '',
      p.nextAction,
      JSON.stringify(p.blockers || []),
      JSON.stringify(p.notes || []),
      p.createdAt,
      p.updatedAt,
      p.archivedAt || null,
    )
    .run();

  const people = (p.people || []).map((name) => name.trim()).filter(Boolean).slice(0, 20);
  for (const name of people) {
    await db
      .prepare('INSERT INTO project_people (id, project_id, owner_id, name) VALUES (?, ?, ?, ?)')
      .bind(crypto.randomUUID(), p.id, userId, name)
      .run();
  }
  const row = await db
    .prepare('SELECT * FROM projects WHERE id = ? AND owner_id = ? LIMIT 1')
    .bind(p.id, userId)
    .first<Record<string, unknown>>();
  return fromRow(row || (p as unknown as Record<string, unknown>), people);
}

export async function updateProject(id: string, patch: Record<string, unknown>): Promise<Project> {
  const { userId } = await requireSession();
  const db = getD1();
  const keyMap: Record<string, string> = {
    name: 'name',
    description: 'description',
    organization: 'organization',
    role: 'role',
    priority: 'priority',
    status: 'status',
    progress: 'progress',
    startDate: 'start_date',
    targetDate: 'target_date',
    phase: 'phase',
    techStack: 'tech_stack',
    repository: 'repository',
    liveUrl: 'live_url',
    nextAction: 'next_action',
    blockers: 'blockers',
    notes: 'notes',
    archivedAt: 'archived_at',
  };
  const jsonCols = new Set(['tech_stack', 'blockers', 'notes']);
  const sets: string[] = ['updated_at = ?'];
  const values: unknown[] = [nowIso()];

  for (const [k, v] of Object.entries(patch)) {
    const col = keyMap[k];
    if (!col || v === undefined) continue;
    sets.push(`${col} = ?`);
    values.push(jsonCols.has(col) ? JSON.stringify(Array.isArray(v) ? v : []) : v);
  }
  values.push(id, userId);

  await db
    .prepare(`UPDATE projects SET ${sets.join(', ')} WHERE id = ? AND owner_id = ?`)
    .bind(...values)
    .run();

  const row = await db
    .prepare('SELECT * FROM projects WHERE id = ? AND owner_id = ? LIMIT 1')
    .bind(id, userId)
    .first<Record<string, unknown>>();
  if (!row) throw new Error('Unable to update project.');

  const { results: peopleRows } = await db
    .prepare('SELECT name FROM project_people WHERE project_id = ? AND owner_id = ? ORDER BY created_at ASC')
    .bind(id, userId)
    .all<{ name: string }>();
  const people = (peopleRows || []).map((x) => x.name).filter((x) => typeof x === 'string' && x.trim());
  return fromRow(row, people);
}

export async function archiveProject(id: string): Promise<void> {
  const { userId } = await requireSession();
  const db = getD1();
  const stamp = nowIso();
  await db
    .prepare(`UPDATE projects SET status = 'archived', archived_at = ?, updated_at = ? WHERE id = ? AND owner_id = ?`)
    .bind(stamp, stamp, id, userId)
    .run();
}

export async function deleteProject(id: string): Promise<void> {
  await archiveProject(id);
}

export async function listIdeas(): Promise<Idea[]> {
  const { userId } = await requireSession();
  const db = getD1();
  const { results } = await db
    .prepare('SELECT id, name, description, created_at, updated_at FROM project_ideas WHERE owner_id = ? ORDER BY updated_at DESC')
    .bind(userId)
    .all<Idea>();
  return results || [];
}

export async function addIdea(name: string, description: string): Promise<Idea> {
  const { userId } = await requireSession();
  const db = getD1();
  const id = crypto.randomUUID();
  const stamp = nowIso();
  await db
    .prepare('INSERT INTO project_ideas (id, owner_id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, userId, name, description, stamp, stamp)
    .run();
  return { id, name, description, created_at: stamp, updated_at: stamp };
}
