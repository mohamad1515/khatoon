INSERT INTO roles (name) VALUES ('Customer'), ('Admin'), ('Super Admin') ON CONFLICT (name) DO NOTHING;
INSERT INTO permissions (key) VALUES
('products.read'), ('products.create'), ('products.update'), ('products.delete'),
('orders.read'), ('orders.update'), ('orders.cancel'), ('orders.refund'),
('users.read'), ('users.update'), ('users.disable'), ('reviews.read'), ('reviews.moderate'),
('inventory.read'), ('inventory.adjust'), ('reports.read'), ('reports.export'),
('settings.read'), ('settings.update'), ('roles.read'), ('roles.manage')
ON CONFLICT (key) DO NOTHING;
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.name IN ('Admin', 'Super Admin')
ON CONFLICT (role_id, permission_id) DO NOTHING;
