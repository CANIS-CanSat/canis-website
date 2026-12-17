import { json } from '@sveltejs/kit';
import Database from 'better-sqlite3';

const db = new Database('visitorCount.db');

db.prepare(
  `
    CREATE TABLE IF NOT EXISTS visitors (
        id INTEGER PRIMARY KEY, 
        overall_count INTEGER DEFAULT 0, 
        distinct_count INTEGER DEFAULT 0
    )
`
).run();

db.prepare(
  `
    CREATE TABLE IF NOT EXISTS visitor_ips (
        ip TEXT PRIMARY KEY
    )
`
).run();

db.prepare(
  `
    CREATE TABLE IF NOT EXISTS hourly_visits (
        hour TEXT PRIMARY KEY,
        overall_count INTEGER DEFAULT 0,
        distinct_count INTEGER DEFAULT 0
    )
`
).run();

db.prepare(
  `
    INSERT INTO visitors (id, overall_count, distinct_count) 
    VALUES (1, 0, 0) 
    ON CONFLICT(id) DO NOTHING
`
).run();

// Function to create an hourly entry with values 0, 0 if it doesn't exist
function createHourlyEntry() {
  const currentHour = new Date();
  currentHour.setHours(currentHour.getHours() + 1); // Add one hour
  const formattedHour = currentHour.toISOString().slice(0, 13); // Get current hour in YYYY-MM-DDTHH format
  db.prepare(
    `
        INSERT INTO hourly_visits (hour, overall_count, distinct_count)
        VALUES (?, 0, 0)
        ON CONFLICT(hour) DO NOTHING
    `
  ).run(formattedHour);
}

// Schedule the function to run every hour
setInterval(createHourlyEntry, 60 * 60 * 1000); // 60 minutes * 60 seconds * 1000 milliseconds

// Initial call to create an entry for the current hour
createHourlyEntry();

// New endpoint to get stats for graphs
export function GET() {
  const hourlyData = db
    .prepare(
      `
        SELECT hour AS label, overall_count, distinct_count 
        FROM hourly_visits 
        WHERE hour >= datetime('now', '-1 day')
    `
    )
    .all();

  const weeklyData = db
    .prepare(
      `
        SELECT hour AS label, overall_count, distinct_count 
        FROM hourly_visits 
        WHERE hour >= datetime('now', '-7 days')
    `
    )
    .all();

  const allTimeData = db
    .prepare(
      `
        SELECT hour AS label, overall_count, distinct_count 
        FROM hourly_visits 
    `
    )
    .all();

  const counts = db
    .prepare('SELECT overall_count, distinct_count FROM visitors WHERE id = 1')
    .get();

  return json({
    everyDistinct: counts.distinct_count,
    everyOverall: counts.overall_count,
    hourly: hourlyData,
    weekly: weeklyData,
    allTime: allTimeData,
  });
}

export async function POST({ request }) {
  const { ip } = await request.json();

  if (!ip) {
    return json({ error: 'IP address required.' }, { status: 400 });
  }

  let isNewVisitor = false;

  const existing = db
    .prepare('SELECT ip FROM visitor_ips WHERE ip = ?')
    .get(ip);
  if (!existing) {
    isNewVisitor = true;
    db.prepare('INSERT INTO visitor_ips (ip) VALUES (?)').run(ip);
    db.prepare(
      'UPDATE visitors SET distinct_count = distinct_count + 1 WHERE id = 1'
    ).run();
  }

  db.prepare(
    'UPDATE visitors SET overall_count = overall_count + 1 WHERE id = 1'
  ).run();

  const currentHour = new Date();
  currentHour.setHours(currentHour.getHours() + 1); // Add one hour
  const formattedHour = currentHour.toISOString().slice(0, 13); // Get current hour in YYYY-MM-DDTHH format

  db.prepare(
    `
        INSERT INTO hourly_visits (hour, overall_count, distinct_count)
        VALUES (?, 0, 0)
        ON CONFLICT(hour) DO NOTHING
    `
  ).run(formattedHour);

  if (isNewVisitor) {
    db.prepare(
      'UPDATE hourly_visits SET distinct_count = distinct_count + 1 WHERE hour = ?'
    ).run(formattedHour);
  }

  db.prepare(
    'UPDATE hourly_visits SET overall_count = overall_count + 1 WHERE hour = ?'
  ).run(formattedHour);

  const updatedCounts = db
    .prepare('SELECT overall_count, distinct_count FROM visitors WHERE id = 1')
    .get();

  return json({
    overall_count: updatedCounts.overall_count,
    distinct_count: updatedCounts.distinct_count,
    new_visitor: isNewVisitor,
  });
}
