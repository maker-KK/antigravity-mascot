// Watches Windows Notification database (wpndatabase.db) for new toast notifications
// from Antigravity, Claude, Codex, and DeepSeek Harness (DSH).
// Also inspects toast XML text to distinguish question/permission vs task completion!
const path = require('path');

const DB = process.env.MASCOT_WPNDB || path.join(
  process.env.LOCALAPPDATA || '',
  'Microsoft',
  'Windows',
  'Notifications',
  'wpndatabase.db'
);

const SQL = `
  SELECT n.Id AS id, h.PrimaryId AS primaryId, CAST(n.Payload AS TEXT) AS xml
  FROM Notification n
  JOIN NotificationHandler h ON h.RecordId = n.HandlerId
  WHERE n.Type = 'toast'
    AND (
      h.PrimaryId GLOB '*Antigravity*'
      OR h.PrimaryId GLOB '*antigravity*'
      OR h.PrimaryId GLOB 'Claude_*!Claude'
      OR h.PrimaryId GLOB 'OpenAI.Codex_*!App'
      OR h.PrimaryId GLOB '*DeepSeek*'
      OR h.PrimaryId GLOB '*deepseek*'
    )
  ORDER BY n.Id DESC
  LIMIT 1
`;

function classifySource(primaryId) {
  if (!primaryId) return null;
  if (/mascot/i.test(primaryId)) return null;
  if (/antigravity/i.test(primaryId)) return 'antigravity';
  if (/^Claude_.*!Claude$/i.test(primaryId)) return 'claude';
  if (/^OpenAI\.Codex_.*!App$/i.test(primaryId)) return 'codex';
  if (/deepseek|\bdsh\b/i.test(primaryId)) return 'dsh';
  return null;
}

function classifyReason(xml, source) {
  if (!xml) return source === 'codex' ? 'complete' : 'question';
  const text = String(xml).replace(/<[^>]+>/g, ' ').trim();
  if (/권한|승인|허용|permission|approve|approval|allow/i.test(text)) return 'permission';
  if (/오류|에러|실패|error|failed/i.test(text)) return 'error';
  if (/\?\s*$|될까요|할까요|주시겠|확인|질문|question|waiting for|needs your/i.test(text)) return 'question';
  return 'complete';
}

function watch(onToast, intervalMs = 1000) {
  let db = null;
  let stmt = null;
  let lastId = null;
  let retryAt = 0;

  function open() {
    const { DatabaseSync } = require('node:sqlite');
    db = new DatabaseSync(DB, { readOnly: true });
    stmt = db.prepare(SQL);
  }

  function close() {
    try { if (db) db.close(); } catch {}
    db = null;
    stmt = null;
  }

  function tick() {
    try {
      if (!db) {
        if (Date.now() < retryAt) return;
        open();
      }
      const row = stmt.get();
      const maxId = row ? Number(row.id || 0) : 0;
      if (lastId === null) {
        lastId = maxId; // Ignore historical notifications on startup
      } else if (maxId > lastId) {
        lastId = maxId;
        const source = classifySource(row && row.primaryId);
        if (source) {
          const reason = classifyReason(row && row.xml, source);
          onToast(source, reason);
        }
      }
    } catch {
      close();
      retryAt = Date.now() + 10000;
    }
  }

  tick();
  const timer = setInterval(tick, intervalMs);
  return () => {
    clearInterval(timer);
    close();
  };
}

module.exports = { watch, classifySource, classifyReason };
