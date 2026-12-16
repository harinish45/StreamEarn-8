import { dbFirst, dbQuery, nowIso, parseJsonArray } from '@/lib/db/neon';
import { safeHttpUrl } from '@/lib/security';

const clean = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (v: unknown, maxItems = 20, maxLength = 120): string[] =>
  Array.isArray(v)
    ? v.filter((x): x is string => typeof x === 'string').slice(0, maxItems).map((x) => x.trim().slice(0, maxLength)).filter(Boolean)
    : [];

function fromProjectRow(r: Record<string, unknown>, people: string[] = []) {
  return {
    id: String(r.id), name: String(r.name || ''), description: String(r.description || ''), people,
    organization: String(r.organization || ''), role: String(r.role || ''), priority: String(r.priority || 'P2'),
    status: String(r.status || 'planning'), progress: Number(r.progress || 0),
    startDate: typeof r.start_date === 'string' && r.start_date ? r.start_date : undefined,
    targetDate: typeof r.target_date === 'string' && r.target_date ? r.target_date : undefined,
    phase: String(r.phase || ''), techStack: parseJsonArray<string>(r.tech_stack),
    repository: typeof r.repository === 'string' && r.repository ? r.repository : undefined,
    liveUrl: typeof r.live_url === 'string' && r.live_url ? r.live_url : undefined,
    nextAction: String(r.next_action || ''), blockers: parseJsonArray<string>(r.blockers),
    notes: parseJsonArray<string>(r.notes),
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : '',
    updatedAt: r.updated_at ? new Date(String(r.updated_at)).toISOString() : '',
    archivedAt: r.archived_at ? new Date(String(r.archived_at)).toISOString() : undefined,
  };
}

export async function listProjects(ownerId: string, includeArchived = false) {
  const rows = await dbQuery<Record<string, unknown>>(
    includeArchived
      ? 'SELECT * FROM projects WHERE owner_id = $1 ORDER BY updated_at DESC'
      : `SELECT * FROM projects WHERE owner_id = $1 AND status <> 'archived' ORDER BY updated_at DESC`,
    [ownerId],
  );
  const peopleByProject = new Map<string, string[]>();
  if (rows.length) {
    const peopleRows = await dbQuery<{ project_id: string; name: string }>(
      'SELECT project_id, name FROM project_people WHERE owner_id = $1 ORDER BY created_at ASC',
      [ownerId],
    );
    for (const p of peopleRows) {
      const current = peopleByProject.get(p.project_id) || [];
      if (typeof p.name === 'string' && p.name.trim()) current.push(p.name.trim());
      peopleByProject.set(p.project_id, current);
    }
  }
  return rows.map((r) => fromProjectRow(r, peopleByProject.get(String(r.id)) || []));
}

export async function createProject(ownerId: string, input: Record<string, unknown>) {
  const name = clean(input.name, 120);
  if (!name) throw new Error('Project name is required.');
  const now = nowIso();
  const priority = ['P0', 'P1', 'P2', 'P3'].includes(String(input.priority)) ? String(input.priority) : 'P2';
  const status = ['idea', 'planning', 'in-progress', 'blocked', 'testing', 'completed', 'archived'].includes(String(input.status)) ? String(input.status) : 'planning';
  const progress = Math.min(100, Math.max(0, Number.isFinite(Number(input.progress)) ? Number(input.progress) : 0));
  const row = await dbFirst<Record<string, unknown>>(
    `INSERT INTO projects (
      owner_id, name, description, organization, role, priority, status, progress,
      start_date, target_date, phase, tech_stack, repository, live_url, next_action, blockers, notes, created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,$15,$16::jsonb,$17::jsonb,$18,$18)
    RETURNING *`,
    [
      ownerId, name, clean(input.description), clean(input.organization, 160), clean(input.role, 120),
      priority, status, progress, clean(input.startDate, 40) || null, clean(input.targetDate, 40) || null,
      clean(input.phase, 120), JSON.stringify(list(input.techStack)), safeHttpUrl(input.repository, 500),
      safeHttpUrl(input.liveUrl, 500), clean(input.nextAction, 300), JSON.stringify(list(input.blockers)),
      JSON.stringify(list(input.notes, 50, 1000)), now,
    ],
  );
  const people = list(input.people, 20, 160);
  for (const person of people) {
    await dbQuery('INSERT INTO project_people (project_id, owner_id, name) VALUES ($1,$2,$3)', [row?.id, ownerId, person]);
  }
  return fromProjectRow(row || { id: '', name }, people);
}

export async function updateProject(ownerId: string, id: string, patch: Record<string, unknown>) {
  const keys: Record<string, string> = {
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
    const col = keys[k];
    if (!col || v === undefined) continue;
    sets.push(jsonCols.has(col) ? `${col} = $${idx}::jsonb` : `${col} = $${idx}`);
    values.push(jsonCols.has(col) ? JSON.stringify(Array.isArray(v) ? v : []) : v);
    idx += 1;
  }
  values.push(id, ownerId);
  const row = await dbFirst<Record<string, unknown>>(
    `UPDATE projects SET ${sets.join(', ')} WHERE id = $${idx} AND owner_id = $${idx + 1} RETURNING *`,
    values,
  );
  if (!row) throw new Error('Project not found.');
  const peopleRows = await dbQuery<{ name: string }>('SELECT name FROM project_people WHERE project_id = $1 AND owner_id = $2 ORDER BY created_at ASC', [id, ownerId]);
  return fromProjectRow(row, peopleRows.map((x) => x.name).filter((x) => typeof x === 'string' && x.trim()));
}

export async function archiveProject(ownerId: string, id: string) {
  const stamp = nowIso();
  await dbQuery(`UPDATE projects SET status = 'archived', archived_at = $1, updated_at = $1 WHERE id = $2 AND owner_id = $3`, [stamp, id, ownerId]);
  return { ok: true };
}

export async function deleteProject(ownerId: string, id: string) {
  return archiveProject(ownerId, id);
}

const PROJECT_ID_RE = /^[0-9a-f-]{36}$/i;
async function assertOwnsProject(ownerId: string, projectId: string) {
  if (!PROJECT_ID_RE.test(projectId)) throw new Error('Invalid project id.');
  const row = await dbFirst('SELECT id FROM projects WHERE id = $1 AND owner_id = $2 LIMIT 1', [projectId, ownerId]);
  if (!row) throw new Error('Project not found.');
}

export async function listTasks(ownerId: string, projectId: string) {
  await assertOwnsProject(ownerId, projectId);
  return dbQuery('SELECT * FROM project_tasks WHERE project_id = $1 AND owner_id = $2 ORDER BY created_at ASC', [projectId, ownerId]);
}

export async function createTask(ownerId: string, projectId: string, input: Record<string, unknown>) {
  await assertOwnsProject(ownerId, projectId);
  const title = clean(input.title, 300);
  if (!title) throw new Error('Task title is required.');
  const priority = ['P0', 'P1', 'P2', 'P3'].includes(String(input.priority)) ? String(input.priority) : 'P2';
  const status = ['todo', 'in-progress', 'blocked', 'done'].includes(String(input.status)) ? String(input.status) : 'todo';
  return dbFirst(
    'INSERT INTO project_tasks (project_id, owner_id, title, description, priority, status, due_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [projectId, ownerId, title, clean(input.description, 5000), priority, status, clean(input.dueDate, 40) || null],
  );
}

export async function listMilestones(ownerId: string, projectId: string) {
  await assertOwnsProject(ownerId, projectId);
  return dbQuery('SELECT * FROM project_milestones WHERE project_id = $1 AND owner_id = $2 ORDER BY target_date ASC NULLS LAST', [projectId, ownerId]);
}

export async function createMilestone(ownerId: string, projectId: string, input: Record<string, unknown>) {
  await assertOwnsProject(ownerId, projectId);
  const title = clean(input.title, 300);
  if (!title) throw new Error('Milestone title is required.');
  const status = ['pending', 'in-progress', 'completed'].includes(String(input.status)) ? String(input.status) : 'pending';
  return dbFirst(
    'INSERT INTO project_milestones (project_id, owner_id, title, status, target_date) VALUES ($1,$2,$3,$4,$5) RETURNING *',
    [projectId, ownerId, title, status, clean(input.targetDate, 40) || null],
  );
}

export async function listPeople(ownerId: string, projectId: string) {
  await assertOwnsProject(ownerId, projectId);
  return dbQuery('SELECT * FROM project_people WHERE project_id = $1 AND owner_id = $2 ORDER BY created_at ASC', [projectId, ownerId]);
}

export async function addPerson(ownerId: string, projectId: string, input: Record<string, unknown>) {
  await assertOwnsProject(ownerId, projectId);
  const name = clean(input.name, 160);
  if (!name) throw new Error('Collaborator name is required.');
  return dbFirst(
    'INSERT INTO project_people (project_id, owner_id, name, role, organization, notes) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [projectId, ownerId, name, clean(input.role, 160), clean(input.organization, 160), clean(input.notes, 2000)],
  );
}
