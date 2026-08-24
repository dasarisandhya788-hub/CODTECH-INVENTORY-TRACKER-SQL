USE `inventory_tracker`;

-- Insert categories
INSERT INTO `categories` (`name`, `description`) VALUES
('Electronics', 'Devices, computers, accessories, and gadgets'),
('Office Supplies', 'Paper, pens, staplers, and daily office stationery'),
('Furniture', 'Office chairs, desks, cabinets, and tables'),
('Accessories', 'Cables, cases, adapters, and components');

-- Insert suppliers
INSERT INTO `suppliers` (`name`, `contact_person`, `email`, `phone`, `address`) VALUES
('Tech World Inc', 'John Doe', 'john.doe@techworld.com', '+1-555-0199', '123 Silicon Valley Road, San Jose, CA'),
('Global Office Corp', 'Sarah Smith', 'sarah.s@globaloffice.com', '+1-555-0145', '456 Corporate Parkway, Chicago, IL'),
('Smart Logistics', 'Robert Lee', 'r.lee@smartlogistics.com', '+1-555-0177', '789 Trade Center Blvd, Houston, TX');

-- Insert products
-- category_id 1 = Electronics, 2 = Office Supplies, 3 = Furniture, 4 = Accessories
-- supplier_id 1 = Tech World Inc, 2 = Global Office Corp, 3 = Smart Logistics
INSERT INTO `products` (`name`, `sku`, `category_id`, `supplier_id`, `quantity`, `minimum_stock_level`, `unit_price`, `description`) VALUES
('Dell XPS 15 Laptop', 'TECH-LAP-001', 1, 1, 15, 5, 1299.99, '15-inch high performance developer laptop'),
('Logitech MX Master 3', 'TECH-MOU-002', 1, 1, 40, 10, 99.99, 'Advanced wireless ergonomic productivity mouse'),
('Ergonomic Mesh Office Chair', 'FURN-CHR-001', 3, 2, 8, 5, 249.50, 'High-back mesh chair with adjustable lumbar support'),
('Heavy Duty Stapler', 'OFFC-STP-001', 2, 2, 2, 5, 19.99, 'Metal desktop stapler, 50 sheets capacity (Low Stock!)'),
('HDMI 2.1 Cable 2m', 'ACCE-CAB-001', 4, 3, 0, 15, 14.99, 'Ultra High Speed HDMI cable for 4K/8K displays (Out of Stock!)'),
('Mechanical Keyboard', 'TECH-KEY-003', 1, 1, 25, 8, 129.99, 'Tenkeyless custom mechanical keyboard with tactile switches');

-- Insert inventory transactions matching initial stock
INSERT INTO `inventory_transactions` (`product_id`, `product_name`, `transaction_type`, `quantity_changed`, `previous_quantity`, `new_quantity`) VALUES
(1, 'Dell XPS 15 Laptop', 'Product Created', 15, 0, 15),
(2, 'Logitech MX Master 3', 'Product Created', 40, 0, 40),
(3, 'Ergonomic Mesh Office Chair', 'Product Created', 8, 0, 8),
(4, 'Heavy Duty Stapler', 'Product Created', 2, 0, 2),
(5, 'HDMI 2.1 Cable 2m', 'Product Created', 0, 0, 0),
(6, 'Mechanical Keyboard', 'Product Created', 25, 0, 25);
