CREATE DATABASE IF NOT EXISTS nutritrack;
USE nutritrack;

DROP TABLE IF EXISTS daily_summary;
DROP TABLE IF EXISTS meals;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    age INT CHECK (age IS NULL OR age > 0),
    gender VARCHAR(20),
    height_cm DECIMAL(5,2),
    weight_kg DECIMAL(5,2),
    daily_goal INT NOT NULL DEFAULT 2200,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(50) NOT NULL UNIQUE,
    badge_color VARCHAR(20) NOT NULL DEFAULT '#2D6A4F'
);

CREATE TABLE meals (
    meal_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    meal_name VARCHAR(120) NOT NULL,
    calories INT NOT NULL CHECK (calories >= 0),
    protein DECIMAL(6,2) NOT NULL DEFAULT 0,
    carbs DECIMAL(6,2) NOT NULL DEFAULT 0,
    fat DECIMAL(6,2) NOT NULL DEFAULT 0,
    meal_date DATE NOT NULL,
    meal_time TIME NOT NULL,
    notes TEXT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_meals_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_meals_category FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

CREATE TABLE daily_summary (
    summary_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    summary_date DATE NOT NULL,
    total_calories INT NOT NULL DEFAULT 0,
    total_protein DECIMAL(8,2) NOT NULL DEFAULT 0,
    total_carbs DECIMAL(8,2) NOT NULL DEFAULT 0,
    total_fat DECIMAL(8,2) NOT NULL DEFAULT 0,
    completed_meals INT NOT NULL DEFAULT 0,
    pending_meals INT NOT NULL DEFAULT 0,
    UNIQUE KEY unique_user_day (user_id, summary_date),
    CONSTRAINT fk_summary_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

INSERT INTO categories (category_name, badge_color) VALUES
('Breakfast', '#52B788'),
('Lunch', '#FFB703'),
('Dinner', '#FF6B5D'),
('Snack', '#2D6A4F');

INSERT INTO users (full_name, email, password, age, gender, height_cm, weight_kg, daily_goal)
VALUES ('Demo User', 'demo@nutritrack.com', 'demo123', 24, 'Other', 170, 68, 2200);

INSERT INTO meals (user_id, category_id, meal_name, calories, protein, carbs, fat, meal_date, meal_time, notes, completed)
VALUES
(1, 1, 'Oats with Banana', 420, 16, 62, 10, CURDATE(), '08:30:00', 'Added chia seeds', TRUE),
(1, 2, 'Paneer Rice Bowl', 680, 32, 78, 24, CURDATE(), '13:10:00', 'High protein lunch', FALSE),
(1, 4, 'Fruit Yogurt', 220, 12, 30, 5, CURDATE(), '17:00:00', 'No added sugar', FALSE),
(1, 3, 'Dal Roti and Salad', 540, 24, 70, 14, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '20:00:00', 'Light dinner', TRUE);

INSERT INTO daily_summary (user_id, summary_date, total_calories, total_protein, total_carbs, total_fat, completed_meals, pending_meals)
SELECT
    m.user_id,
    m.meal_date,
    SUM(m.calories),
    SUM(m.protein),
    SUM(m.carbs),
    SUM(m.fat),
    SUM(CASE WHEN m.completed THEN 1 ELSE 0 END),
    SUM(CASE WHEN m.completed THEN 0 ELSE 1 END)
FROM meals m
GROUP BY m.user_id, m.meal_date;

-- Login
SELECT user_id, full_name, email, daily_goal
FROM users
WHERE email = 'demo@nutritrack.com' AND password = 'demo123';

-- Read meals with JOIN, ORDER BY
SELECT m.meal_id, m.meal_name, c.category_name, m.calories, m.protein, m.carbs, m.fat, m.meal_date, m.meal_time, m.completed
FROM meals m
JOIN categories c ON m.category_id = c.category_id
WHERE m.user_id = 1
ORDER BY m.meal_date DESC, m.meal_time DESC;

-- Daily totals with SUM and COUNT
SELECT meal_date, COUNT(*) AS total_meals, SUM(calories) AS total_calories, SUM(protein) AS total_protein
FROM meals
WHERE user_id = 1 AND meal_date = CURDATE()
GROUP BY meal_date;

-- Weekly report with AVG, highest, and lowest friendly query
SELECT meal_date, SUM(calories) AS calories_per_day
FROM meals
WHERE user_id = 1 AND meal_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
GROUP BY meal_date
ORDER BY meal_date;

SELECT AVG(day_total) AS average_calories, MAX(day_total) AS highest_calories, MIN(day_total) AS lowest_calories
FROM (
    SELECT meal_date, SUM(calories) AS day_total
    FROM meals
    WHERE user_id = 1
    GROUP BY meal_date
) AS daily_totals;
