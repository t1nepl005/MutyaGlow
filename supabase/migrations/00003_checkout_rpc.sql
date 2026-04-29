-- Create type idempotently
DO $$ BEGIN
    CREATE TYPE cart_item_input AS (product_id UUID, quantity INT);
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE OR REPLACE FUNCTION place_order_cod(
  p_user_id UUID,
  p_address_id UUID,
  p_delivery_fee INT,
  p_items cart_item_input[]
)
RETURNS UUID AS $$
DECLARE
  v_order_id UUID;
  v_payment_id UUID;
  v_subtotal INT := 0;
  v_total_amount INT := 0;
  v_item cart_item_input;
  v_price INT;
  v_stock INT;
  v_items_jsonb JSONB := '[]'::jsonb;
BEGIN
  -- Validate items and calculate subtotal
  FOREACH v_item IN ARRAY p_items LOOP
    -- Lookup real price
    SELECT price, stock INTO v_price, v_stock
    FROM products
    WHERE id = v_item.product_id AND available = true;

    IF v_price IS NULL THEN
      RAISE EXCEPTION 'Product % not available', v_item.product_id;
    END IF;

    IF v_stock < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for product %', v_item.product_id;
    END IF;

    -- Update stock
    UPDATE products
    SET stock = stock - v_item.quantity
    WHERE id = v_item.product_id;

    -- Accumulate subtotal
    v_subtotal := v_subtotal + (v_price * v_item.quantity);

    -- Append to items jsonb
    v_items_jsonb := v_items_jsonb || jsonb_build_object(
      'product_id', v_item.product_id,
      'quantity', v_item.quantity,
      'price', v_price
    );
  END LOOP;

  v_total_amount := v_subtotal + p_delivery_fee;

  -- Insert order
  INSERT INTO orders (
    user_id,
    subtotal,
    delivery_fee,
    total_amount,
    status,
    delivery_address_id,
    payment_method,
    items
  ) VALUES (
    p_user_id,
    v_subtotal,
    p_delivery_fee,
    v_total_amount,
    'pending',
    p_address_id,
    'cod',
    v_items_jsonb
  ) RETURNING id INTO v_order_id;

  -- Insert payment
  INSERT INTO payments (
    order_id,
    method,
    status
  ) VALUES (
    v_order_id,
    'cod',
    'pending'
  ) RETURNING id INTO v_payment_id;

  -- Update order with payment_id
  UPDATE orders
  SET payment_id = v_payment_id
  WHERE id = v_order_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
