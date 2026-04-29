INSERT INTO delivery_services (name, description, pricing, estimated_time, coverage_areas, rating, image, available)
SELECT 'Standard Delivery', '3-5 business days', 8000, '3-5 days', '["Metro Manila", "Ilocos Region", "All Regions"]'::jsonb, 4.5, '', true
WHERE NOT EXISTS (SELECT 1 FROM delivery_services WHERE name = 'Standard Delivery');

INSERT INTO delivery_services (name, description, pricing, estimated_time, coverage_areas, rating, image, available)
SELECT 'Express Delivery', '1-2 business days', 15000, '1-2 days', '["Metro Manila", "Ilocos Region"]'::jsonb, 4.8, '', true
WHERE NOT EXISTS (SELECT 1 FROM delivery_services WHERE name = 'Express Delivery');
