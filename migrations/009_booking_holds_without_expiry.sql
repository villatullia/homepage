-- Preserve the date blocks of bookings already in progress.
UPDATE date_blocks
SET expires_at = NULL,
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE kind = 'HOLD'
  AND released_at IS NULL
  AND expires_at > unixepoch()
  AND booking_id IN (
    SELECT id FROM bookings
    WHERE status IN (
      'AWAITING_OWNER_SIGNATURE', 'AWAITING_GUEST_SIGNATURE', 'AGREEMENT_SIGNED',
      'AWAITING_PAYMENT', 'PAYMENT_PROCESSING', 'PAYMENT_FAILED'
    )
  );
