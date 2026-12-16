import { requireSession } from '@/lib/db/auth';
import { dbFirst, dbQuery, nowIso, parseJsonArray } from '@/lib/db/neon';

export type ProjectStatus = 'idea' | 'planning' | 'in-progress' | 'blocked' | 'testing' | 'completed' | 'archived';
export type ProjectPriority = 'P0' | 'P1' | 'P2' | 'P3';
export type Project = {
  id: string; name: string; description: string; people: string[]; organization: string; role: string;
  priority: ProjectPriority; status: ProjectStatus; progress: number; startDate?: string; targetDate?: string;
  phase: string; techStack: string[]; repository?: string; liveUrl?: string; nextAction: string;
  blockers: string[]; notes: string[]; createdAt: string; updatedAt: string; archivedAt?: string;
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
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : '',
    updatedAt: r.updated_at ? new Date(String(r.updated_at)).toISOString() : '',
    archivedAt: r.archived_at ? new Date(String(r.archived_at)).toISOString() : undefined,
  };
}

export async function listProjects(): Promise<Project[]> {
  const { userId } = await requireSession();
  const rows = await dbQuery<Record<string, unknown>>(
    `SELECT id, name, description, organization, role, priority, status, progress,
            start_date, target_date, phase, tech_stack, repository, live_url,
            next_action, blockers, notes, created_at, updated_at, archived_at
     FROM projects WHERE owner_id = $1 ORDER BY updated_at DESC`,
    [userId],
  );
  return rows.map((r) => fromRow(r, []));
}

export async function addProject(p: Project): Promise<Project> {
  const { userId } = await requireSession();
  const row = await dbFirst<Record<string, unknown>>(
    `INSERT INTO projects (
      id, owner_id, name, description, organization, role, priority, status, progress,
      start_date, target_date, phase, tech_stack, repository, live_url,
      next_action, blockers, notes, created_at, updated_at, archived_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15,$16,$17::jsonb,$18::jsonb,$19,$20,$21)
    RETURNING *`,
    [
      p.id, userId, p.name, p.description, p.organization, p.role, p.priority, p.status, p.progress,
      p.startDate || null, p.targetDate || null, p.phase, JSON.stringify(p.techStack || []),
      p.repository || '', p.liveUrl || '', p.nextAction, JSON.stringify(p.blockers || []),
      JSON.stringify(p.notes || []), p.createdAt, p.updatedAt, p.archivedAt || null,
    ],
  );
  const people = (p.people || []).map((n) => n.trim()).filter(Boolean).slice(0, 20);
  for (const name of people) {
    await dbQuery('INSERT INTO project_people (project_id, owner_id, name) VALUES ($1,$2,$3)', [p.id, userId, name]);
  }
  return fromRow(row || (p as unknown as Record<string, unknown>), people);
}

export async function updateProject(id: string, patch: Record<string, unknown>): Promise<Project> {
  const { userId } = await requireSession();
  const keyMap: Record<string, string> = {
    name: 'name', description: 'description', organization: 'organization', role: 'role',
    priority: 'priority', status: 'status', progress: 'progress', startDate: 'start_date',
    targetDate: 'target_date', phase: 'phase', techStack: 'tech_stack', repository: 'repository',
    liveUrl: 'live_url', nextAction: 'next_action', blockers: 'blockers', notes: 'notes', archivedAt: 'archived_at',
  };
  const jsonCols = new Set(['tech_stack', 'blockers', 'notes']);
  const sets: string[] = ['updated_at = $1'];
  const values: unknown[] = [nowIso()];
  let idx = 2;
  for (const [k, v] of Object.entries(patch)) {
    const col = keyMap[k];
    if (!col || v === undefined) continue;
    sets.push(jsonCols.has(col) ? `${col} = $${idx}::jsonb` : `${col} = $${idx}`);
    values.push(jsonCols.has(col) ? JSON.stringify(Array.isArray(v) ? v : []) : v);
    idx += 1;
  }
  values.push(id, userId);
  const row = await dbFirst<Record<string, unknown>>(
    `UPDATE projects SET ${sets.join(', ')} WHERE id = $${idx} AND owner_id = $${idx + 1} RETURNING *`,
    values,
  );
  if (!row) throw new Error('Unable to update project.');
  const peopleRows = await dbQuery<{ name: string }>(
    'SELECT name FROM project_people WHERE project_id = $1 AND owner_id = $2 ORDER BY created_at ASC',
    [id, userId],
  );
  return fromRow(row, peopleRows.map((x) => x.name).filter((x) => typeof x === 'string' && x.trim()));
}

export async function archiveProject(id: string): Promise<void> {
  const { userId } = await requireSession();
  const stamp = nowIso();
  await dbQuery(`UPDATE projects SET status = 'archived', archived_at = $1, updated_at = $1 WHERE id = $2 AND owner_id = $3`, [stamp, id, userId]);
}

export async function deleteProject(id: string): Promise<void> {
  await archiveProject(id);
}

export async function listIdeas(): Promise<Idea[]> {
  const { userId } = await requireSession();
  return dbQuery<Idea>('SELECT id, name, description, created_at, updated_at FROM project_ideas WHERE owner_id = $1 ORDER BY updated_at DESC', [userId]);
}

export async function addIdea(name: string, description: string): Promise<Idea> {
  const { userId } = await requireSession();
  const row = await dbFirst<Idea>(
    'INSERT INTO project_ideas (owner_id, name, description) VALUES ($1,$2,$3) RETURNING id, name, description, created_at, updated_at',
    [userId, name, description],
  );
  if (!row) throw new Error('Unable to save project idea.');
  return row;
}
