DROP TABLE IF EXISTS products;

CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


INSERT INTO products (name, description, price, quantity)
VALUES 
    ('Wireless Mouse', 'Ergonomic wireless mouse with adjustable DPI settings', 25.99, 50),
    ('Mechanical Keyboard', 'RGB mechanical keyboard with blue switches', 79.99, 30),
    ('Laptop Stand', 'Adjustable aluminum laptop stand', 19.99, 100),
    ('USB-C Hub', '6-in-1 USB-C hub with HDMI, USB-A, and SD card slots', 35.49, 75),
    ('Noise-Canceling Headphones', 'Over-ear headphones with active noise cancellation', 129.99, 20);