# NutriTrack - Smart Nutrition Meal Planner and Calorie Tracking System

NutriTrack is a beginner-friendly Java Full Stack CRUD project. The frontend uses HTML, CSS, JavaScript, Bootstrap, and Chart.js. The backend uses Java 17, JDBC, DAO classes, prepared statements, and MySQL.

## Project Structure

```text
NutriTrack/
  index.html
  login.html
  register.html
  dashboard.html
  addMeal.html
  meals.html
  profile.html
  reports.html
  css/style.css
  js/app.js
  images/
  java/DBConnection.java
  java/User.java
  java/Meal.java
  java/UserDAO.java
  java/MealDAO.java
  java/Main.java
  database/nutritrack.sql
```

## What This Project Demonstrates

- Registration, login, logout, profile update, and password update method.
- Meal CRUD: create, read, search, update completion, edit details, delete, and bulk delete.
- Dashboard summary: calories, remaining calories, macros, completed meals, pending meals.
- Daily and weekly report queries using `COUNT`, `SUM`, `AVG`, `GROUP BY`, `ORDER BY`, and `JOIN`.
- MySQL schema with primary keys, foreign keys, unique constraints, and check constraints.
- DAO pattern with prepared statements and exception handling.

## Phase 1 - Database Setup

Objective: Create the MySQL database, tables, relationships, and sample data.

Steps:
1. Open MySQL Workbench.
2. Open `database/nutritrack.sql`.
3. Run the full script.
4. Confirm the schema `nutritrack` appears.
5. Run `SELECT * FROM users;` and `SELECT * FROM meals;`.

Expected output:
- One demo user.
- Four categories.
- Sample meals for today and yesterday.

Common errors:
- If `CHECK` constraints fail, use MySQL 8 or above.
- If the database already exists, the script drops and recreates project tables.

Testing procedure:
```sql
USE nutritrack;
SELECT * FROM users;
SELECT * FROM categories;
SELECT * FROM meals;
```

## Phase 2 - Java JDBC Setup

Objective: Connect Java to MySQL using JDBC.

Steps:
1. Install JDK 17 or above.
2. Download MySQL Connector/J from the official MySQL site.
3. Place the `.jar` somewhere easy to reference, such as `lib/mysql-connector-j.jar`.
4. Open `java/DBConnection.java`.
5. Change `PASSWORD` to your MySQL root password.

Compile:
```bash
javac -cp ".;lib/mysql-connector-j.jar" java/*.java
```

Run on Windows:
```bash
java -cp "java;lib/mysql-connector-j.jar" Main
```

Expected output:
```text
NutriTrack - Java JDBC Console Demo
1. Login
2. Register
```

Demo login:
```text
email: demo@nutritrack.com
password: demo123
```

Common errors:
- `Access denied for user root`: update username or password in `DBConnection.java`.
- `No suitable driver`: MySQL Connector/J is missing from the classpath.
- `Unknown database nutritrack`: run the SQL script first.

## Phase 3 - Login and Registration

Objective: Allow users to register and login.

Frontend files:
- `login.html`
- `register.html`
- `js/app.js`

Backend files:
- `User.java`
- `UserDAO.java`

Important SQL:
```sql
INSERT INTO users (full_name, email, password, daily_goal) VALUES (?, ?, ?, ?);
SELECT user_id, full_name, email, daily_goal FROM users WHERE email = ? AND password = ?;
```

Explanation:
- The frontend demo stores users in `localStorage`.
- The Java backend stores users in MySQL.
- Prepared statements prevent SQL injection by separating SQL code from user input.

## Phase 4 - Meal CRUD

Objective: Add, view, update, and delete meals.

Frontend files:
- `addMeal.html`
- `meals.html`
- `js/app.js`

Backend files:
- `Meal.java`
- `MealDAO.java`

Important methods:
- `addMeal(Meal meal)`
- `getMealsByUser(int userId)`
- `updateMeal(Meal meal)`
- `deleteMeal(int mealId)`
- `deleteMultipleMeals(List<Integer> mealIds)`

Testing procedure:
1. Open `login.html`.
2. Login using the demo account.
3. Open Meals.
4. Add a meal.
5. Edit it.
6. Mark it complete.
7. Delete it.

## Phase 5 - Search, Filters, Completion, Daily Summary

Objective: Make meal tracking easier to use.

Features:
- Search as you type.
- Filter by category.
- Filter by date.
- Sort by date or calories.
- Checkbox completion.
- Daily macro and calorie totals.

Important SQL:
```sql
SELECT meal_date, COUNT(*) AS total_meals, SUM(calories) AS total_calories
FROM meals
WHERE user_id = ? AND meal_date = CURDATE()
GROUP BY meal_date;
```

Expected output:
- Dashboard counters update based on today's meals.
- Completed meals appear visually faded with strikethrough text.

## Phase 6 - Reports, Dashboard, Profile, Validation, Final UI

Objective: Present useful insights with a product-style interface.

Features:
- Dashboard summary cards.
- Calorie progress ring.
- Macro stacked bar.
- Weekly Chart.js report.
- Monthly Chart.js trend.
- Profile update form.
- Toast notifications.
- Custom delete confirmation modal.
- Responsive sidebar that becomes bottom navigation on mobile.

Important SQL:
```sql
SELECT meal_date, SUM(calories) AS calories_per_day
FROM meals
WHERE user_id = ? AND meal_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
GROUP BY meal_date
ORDER BY meal_date;
```

## How to Explain This in an Interview

Start with the architecture:
- HTML, CSS, and JavaScript handle the user interface.
- Java model classes represent database rows.
- DAO classes contain all database operations.
- `DBConnection` creates the JDBC connection.
- MySQL stores users, categories, meals, and daily summaries.

Then explain one CRUD example:
- Add meal form collects input.
- JavaScript validates and stores demo data in the browser.
- In the backend, `MealDAO.addMeal()` uses an `INSERT` prepared statement.
- MySQL saves the meal with `user_id` and `category_id` foreign keys.

Then explain reports:
- Reports use grouped SQL queries.
- `SUM(calories)` calculates daily totals.
- `AVG`, `MAX`, and `MIN` help identify eating patterns.

## Beginner Line-by-Line Guide

Use this pattern when explaining code:
- `import java.sql.Connection;` brings JDBC connection support into Java.
- `PreparedStatement` stores SQL with placeholders like `?`.
- `statement.setString(1, email);` fills the first placeholder safely.
- `executeUpdate()` is used for `INSERT`, `UPDATE`, and `DELETE`.
- `executeQuery()` is used for `SELECT`.
- `ResultSet` reads rows returned by the database.
- `try-with-resources` automatically closes database objects.

## Notes

The frontend is fully usable as a browser demo using `localStorage`. The Java backend is a JDBC console implementation that demonstrates the required industry-style DAO pattern and database CRUD. In a larger production project, these two layers would be connected through servlets, Spring Boot REST APIs, or another Java web framework.
