import Activity from '../models/Activity.js';

export async function logActivity({ actor, client = null, project = null, type, summary, meta = {} }) {
  try {
    await Activity.create({
      actor: actor?._id || actor || null,
      client: client?._id || client || null,
      project: project?._id || project || null,
      type,
      summary,
      meta,
    });
  } catch (error) {
    console.warn('[Activity] Failed to log activity:', error.message);
  }
}
