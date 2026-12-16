import { getD1, nowIso, parseJsonArray } from '@/lib/cf/d1';
import { safeHttpUrl } from '@/lib/security';

const clean = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (v: unknown, maxItems = 20, maxLength = 120): string[] =>
  Array.isArray(v)
    ? v.filter((x): x is string => typeof x === 'string').slice(0, maxItems).map((x) => x.trim().slice(0, maxLength)).filter(Boolean)
    : [];

function fromProjectRow(r: Record<string, unknown>, people: string[] = []) {
  return {
    id: String(r.id),
    name: String(r.name || ''),
    description: String(r.description || ''),
    people,
    organization: String(r.organization || ''),
    role: String(r.role || ''),
    priority: String(r.priority || 'P2'),
    status: String(r.status || 'planning'),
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

export async function listProjects(ownerId: string, includeArchived = false) {
  const db = getD1();
  const sql = includeArchived
    ? 'SELECT * FROM projects WHERE owner_id = ? ORDER BY updated_at DESC'
    : `SELECT * FROM projects WHERE owner_id = ? AND status != 'archived' ORDER BY updated_at DESC`;
  const { results } = await db.prepare(sql).bind(ownerId).all<Record<string, unknown>>();
  const rows = results || [];
  const peopleByProject = new Map<string, string[]>();
  if (rows.length) {
    const { results: peopleRows } = await db
      .prepare('SELECT project_id, name FROM project_people WHERE owner_id = ? ORDER BY created_at ASC')
      .bind(ownerId)
      .all<{ project_id: string; name: string }>();
    for (const p of peopleRows || []) {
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
  const db = getD1();
  const id = crypto.randomUUID();
  const priority = ['P0', 'P1', 'P2', 'P3'].includes(String(input.priority)) ? String(input.priority) : 'P2';
  const status = ['idea', 'planning', 'in-progress', 'blocked', 'testing', 'completed', 'archived'].includes(String(input.status))
    ? String(input.status)
    : 'planning';
  const progress = Math.min(100, Math.max(0, Number.isFinite(Number(input.progress)) ? Number(input.progress) : 0));
  const techStack = list(input.techStack);
  const blockers = list(input.blockers);
  const notes = list(input.notes, 50, 1000);

  await db
    .prepare(
      `INSERT INTO projects (
        id, owner_id, name, description, organization, role, priority, status, progress,
        start_date, target_date, phase, tech_stack, repository, live_url, next_action, blockers, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      ownerId,
      name,
      clean(input.description),
      clean(input.organization, 160),
      clean(input.role, 120),
      priority,
      status,
      progress,
      clean(input.startDate, 40) || null,
      clean(input.targetDate, 40) || null,
      clean(input.phase, 120),
      JSON.stringify(techStack),
      safeHttpUrl(input.repository, 500),
      safeHttpUrl(input.liveUrl, 500),
      clean(input.nextAction, 300),
      JSON.stringify(blockers),
      JSON.stringify(notes),
      now,
      now,
    )
    .run();

  const people = list(input.people, 20, 160);
  for (const person of people) {
    await db
      .prepare('INSERT INTO project_people (id, project_id, owner_id, name) VALUES (?, ?, ?, ?)')
      .bind(crypto.randomUUID(), id, ownerId, person)
      .run();
  }
  const row = await db.prepare('SELECT * FROM projects WHERE id = ? AND owner_id = ? LIMIT 1').bind(id, ownerId).first<Record<string, unknown>>();
  return fromProjectRow(row || { id, name }, people);
}

export async function updateProject(ownerId: string, id: string, patch: Record<string, unknown>) {
  const db = getD1();
  const keys: Record<string, string> = {
    name: 'name', description: 'description', organization: 'organization', role: 'role',
    priority: 'priority', status: 'status', progress: 'progress', startDate: 'start_date',
    targetDate: 'target_date', phase: 'phase', techStack: 'tech_stack', repository: 'repository',
    liveUrl: 'live_url', nextAction: 'next_action', blockers: 'blockers', notes: 'notes', archivedAt: 'archived_at',
  };
  const jsonCols = new Set(['tech_stack', 'blockers', 'notes']);
  const sets: string[] = ['updated_at = ?'];
  const values: unknown[] = [nowIso()];
  for (const [k, v] of Object.entries(patch)) {
    const col = keys[k];
    if (!col || v === undefined) continue;
    sets.push(`${col} = ?`);
    values.push(jsonCols.has(col) ? JSON.stringify(Array.isArray(v) ? v : []) : v);
  }
  values.push(id, ownerId);
  await db.prepare(`UPDATE projects SET ${sets.join(', ')} WHERE id = ? AND owner_id = ?`).bind(...values).run();
  const row = await db.prepare('SELECT * FROM projects WHERE id = ? AND owner_id = ? LIMIT 1').bind(id, ownerId).first<Record<string, unknown>>();
  if (!row) throw new Error('Project not found.');
  const { results: peopleRows } = await db
    .prepare('SELECT name FROM project_people WHERE project_id = ? AND owner_id = ? ORDER BY created_at ASC')
    .bind(id, ownerId)
    .all<{ name: string }>();
  const people = (peopleRows || []).map((x) => x.name).filter((x) => typeof x === 'string' && x.trim());
  return fromProjectRow(row, people);
}

export async function archiveProject(ownerId: string, id: string) {
  const db = getD1();
  const stamp = nowIso();
  await db
    .prepare(`UPDATE projects SET status = 'archived', archived_at = ?, updated_at = ? WHERE id = ? AND owner_id = ?`)
    .bind(stamp, stamp, id, ownerId)
    .run();
  return { ok: true };
}

export async function deleteProject(ownerId: string, id: string) {
  return archiveProject(ownerId, id);
}

const PROJECT_ID_RE = /^[0-9a-f-]{36}$/i;
async function assertOwnsProject(ownerId: string, projectId: string) {
  if (!PROJECT_ID_RE.test(projectId)) throw new Error('Invalid project id.');
  const row = await getD1()
    .prepare('SELECT id FROM projects WHERE id = ? AND owner_id = ? LIMIT 1')
    .bind(projectId, ownerId)
    .first<{ id: string }>();
  if (!row) throw new Error('Project not found.');
}

export async function listTasks(ownerId: string, projectId: string) {
  await assertOwnsProject(ownerId, projectId);
  const { results } = await getD1()
    .prepare('SELECT * FROM project_tasks WHERE project_id = ? AND owner_id = ? ORDER BY created_at ASC')
    .bind(projectId, ownerId)
    .all();
  return results || [];
}

export async function createTask(ownerId: string, projectId: string, input: Record<string, unknown>) {
  await assertOwnsProject(ownerId, projectId);
  const title = clean(input.title, 300);
  if (!title) throw new Error('Task title is required.');
  const id = crypto.randomUUID();
  const priority = ['P0', 'P1', 'P2', 'P3'].includes(String(input.priority)) ? String(input.priority) : 'P2';
  const status = ['todo', 'in-progress', 'blocked', 'done'].includes(String(input.status)) ? String(input.status) : 'todo';
  await getD1()
    .prepare('INSERT INTO project_tasks (id, project_id, owner_id, title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, projectId, ownerId, title, clean(input.description, 5000), priority, status, clean(input.dueDate, 40) || null)
    .run();
  return getD1().prepare('SELECT * FROM project_tasks WHERE id = ?').bind(id).first();
}

export async function listMilestones(ownerId: string, projectId: string) {
  await assertOwnsProject(ownerId, projectId);
  const { results } = await getD1()
    .prepare('SELECT * FROM project_milestones WHERE project_id = ? AND owner_id = ? ORDER BY target_date ASC')
    .bind(projectId, ownerId)
    .all();
  return results || [];
}

export async function createMilestone(ownerId: string, projectId: string, input: Record<string, unknown>) {
  await assertOwnsProject(ownerId, projectId);
  const title = clean(input.title, 300);
  if (!title) throw new Error('Milestone title is required.');
  const id = crypto.randomUUID();
  const status = ['pending', 'in-progress', 'completed'].includes(String(input.status)) ? String(input.status) : 'pending';
  await getD1()
    .prepare('INSERT INTO project_milestones (id, project_id, owner_id, title, status, target_date) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, projectId, ownerId, title, status, clean(input.targetDate, 40) || null)
    .run();
  return getD1().prepare('SELECT * FROM project_milestones WHERE id = ?').bind(id).first();
}

export async function listPeople(ownerId: string, projectId: string) {
  await assertOwnsProject(ownerId, projectId);
  const { results } = await getD1()
    .prepare('SELECT * FROM project_people WHERE project_id = ? AND owner_id = ? ORDER BY created_at ASC')
    .bind(projectId, ownerId)
    .all();
  return results || [];
}

export async function addPerson(ownerId: string, projectId: string, input: Record<string, unknown>) {
  await assertOwnsProject(ownerId, projectId);
  const name = clean(input.name, 160);
  if (!name) throw new Error('Collaborator name is required.');
  const id = crypto.randomUUID();
  await getD1()
    .prepare('INSERT INTO project_people (id, project_id, owner_id, name, role, organization, notes) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(id, projectId, ownerId, name, clean(input.role, 160), clean(input.organization, 160), clean(input.notes, 2000))
    .run();
  return getD1().prepare('SELECT * FROM project_people WHERE id = ?').bind(id).first();
}
