CREATE OR REPLACE FUNCTION expire_stale_ewallet_orders()
RETURNS void AS $$
DECLARE
  v_order RECORD;
  v_item JSONB;
BEGIN
  FOR v_order IN
    SELECT id, items FROM orders
    WHERE status = 'awaiting_payment'
      AND created_at < now() - interval '30 minutes'
  LOOP
    -- Restore stock for each item
    FOR v_item IN SELECT jsonb_array_elements(v_order.items)
    LOOP
      UPDATE products
      SET stock = stock + (v_item->>'quantity')::int
      WHERE id = (v_item->>'product_id')::uuid;
    END LOOP;
    -- Expire order
    UPDATE orders SET status = 'payment_failed' WHERE id = v_order.id;
    UPDATE payments SET status = 'failed' WHERE order_id = v_order.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: the following is commented out because it requires pg_cron extension to be active.
-- If the project uses Supabase, enable pg_cron in the dashboard and run this:
-- SELECT cron.schedule('expire-ewallet-orders', '*/15 * * * *', 'SELECT expire_stale_ewallet_orders()');
