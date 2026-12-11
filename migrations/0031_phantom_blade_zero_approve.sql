-- 0029 only promotes pending rows whose source is still trends-seed.
-- phantom-blade-zero was already pending + editorial, with no review and no
-- saved roster, so the insert conflicted and the page stayed unpublished.
-- 0030 then stamped the cited note. Approve that one untouched row. A
-- rejection, a review timestamp, or a saved roster blocks this.

UPDATE keywords
SET status = 'approved',
    source = 'editorial',
    approved_at = '2026-11-04T12:10:00.000Z',
    reviewed_at = '2026-11-04T12:10:00.000Z'
WHERE slug = 'phantom-blade-zero'
  AND status = 'pending'
  AND reviewed_at IS NULL
  AND approved_at IS NULL
  AND (items_json IS NULL OR items_json = '' OR items_json = '[]');
