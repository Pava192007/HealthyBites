import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Time;
import java.util.ArrayList;
import java.util.List;

public class MealDAO {
    public boolean addMeal(Meal meal) {
        String sql = """
                INSERT INTO meals (user_id, category_id, meal_name, calories, protein, carbs, fat, meal_date, meal_time, notes, completed)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """;

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            fillMealStatement(statement, meal);
            statement.setBoolean(11, meal.isCompleted());
            return statement.executeUpdate() > 0;
        } catch (SQLException exception) {
            System.out.println("Add meal failed: " + exception.getMessage());
            return false;
        }
    }

    public List<Meal> getMealsByUser(int userId) {
        String sql = """
                SELECT m.*, c.category_name
                FROM meals m
                JOIN categories c ON m.category_id = c.category_id
                WHERE m.user_id = ?
                ORDER BY m.meal_date DESC, m.meal_time DESC
                """;
        List<Meal> meals = new ArrayList<>();

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);
            try (ResultSet resultSet = statement.executeQuery()) {
                while (resultSet.next()) {
                    meals.add(mapMeal(resultSet));
                }
            }
        } catch (SQLException exception) {
            System.out.println("Read meals failed: " + exception.getMessage());
        }
        return meals;
    }

    public List<Meal> searchMeals(int userId, String keyword) {
        String sql = """
                SELECT m.*, c.category_name
                FROM meals m
                JOIN categories c ON m.category_id = c.category_id
                WHERE m.user_id = ? AND m.meal_name LIKE ?
                ORDER BY m.meal_date DESC
                """;
        List<Meal> meals = new ArrayList<>();

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);
            statement.setString(2, "%" + keyword + "%");
            try (ResultSet resultSet = statement.executeQuery()) {
                while (resultSet.next()) {
                    meals.add(mapMeal(resultSet));
                }
            }
        } catch (SQLException exception) {
            System.out.println("Search failed: " + exception.getMessage());
        }
        return meals;
    }

    public boolean updateMeal(Meal meal) {
        String sql = """
                UPDATE meals
                SET user_id = ?, category_id = ?, meal_name = ?, calories = ?, protein = ?, carbs = ?, fat = ?,
                    meal_date = ?, meal_time = ?, notes = ?, completed = ?
                WHERE meal_id = ?
                """;

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            fillMealStatement(statement, meal);
            statement.setBoolean(11, meal.isCompleted());
            statement.setInt(12, meal.getMealId());
            return statement.executeUpdate() > 0;
        } catch (SQLException exception) {
            System.out.println("Update meal failed: " + exception.getMessage());
            return false;
        }
    }

    public boolean updateCompletion(int mealId, boolean completed) {
        String sql = "UPDATE meals SET completed = ? WHERE meal_id = ?";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setBoolean(1, completed);
            statement.setInt(2, mealId);
            return statement.executeUpdate() > 0;
        } catch (SQLException exception) {
            System.out.println("Completion update failed: " + exception.getMessage());
            return false;
        }
    }

    public boolean deleteMeal(int mealId) {
        String sql = "DELETE FROM meals WHERE meal_id = ?";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, mealId);
            return statement.executeUpdate() > 0;
        } catch (SQLException exception) {
            System.out.println("Delete meal failed: " + exception.getMessage());
            return false;
        }
    }

    public boolean deleteMultipleMeals(List<Integer> mealIds) {
        String sql = "DELETE FROM meals WHERE meal_id = ?";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            for (int mealId : mealIds) {
                statement.setInt(1, mealId);
                statement.addBatch();
            }
            int[] results = statement.executeBatch();
            return results.length == mealIds.size();
        } catch (SQLException exception) {
            System.out.println("Bulk delete failed: " + exception.getMessage());
            return false;
        }
    }

    public void printWeeklyReport(int userId) {
        String sql = """
                SELECT meal_date, SUM(calories) AS total_calories, AVG(calories) AS average_meal_calories
                FROM meals
                WHERE user_id = ? AND meal_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
                GROUP BY meal_date
                ORDER BY meal_date
                """;

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setInt(1, userId);
            try (ResultSet resultSet = statement.executeQuery()) {
                while (resultSet.next()) {
                    System.out.println(resultSet.getDate("meal_date") + " | Total: " + resultSet.getInt("total_calories") + " | Avg meal: " + resultSet.getDouble("average_meal_calories"));
                }
            }
        } catch (SQLException exception) {
            System.out.println("Weekly report failed: " + exception.getMessage());
        }
    }

    private void fillMealStatement(PreparedStatement statement, Meal meal) throws SQLException {
        statement.setInt(1, meal.getUserId());
        statement.setInt(2, meal.getCategoryId());
        statement.setString(3, meal.getMealName());
        statement.setInt(4, meal.getCalories());
        statement.setDouble(5, meal.getProtein());
        statement.setDouble(6, meal.getCarbs());
        statement.setDouble(7, meal.getFat());
        statement.setDate(8, Date.valueOf(meal.getMealDate()));
        statement.setTime(9, Time.valueOf(meal.getMealTime()));
        statement.setString(10, meal.getNotes());
    }

    private Meal mapMeal(ResultSet resultSet) throws SQLException {
        Meal meal = new Meal();
        meal.setMealId(resultSet.getInt("meal_id"));
        meal.setUserId(resultSet.getInt("user_id"));
        meal.setCategoryId(resultSet.getInt("category_id"));
        meal.setCategoryName(resultSet.getString("category_name"));
        meal.setMealName(resultSet.getString("meal_name"));
        meal.setCalories(resultSet.getInt("calories"));
        meal.setProtein(resultSet.getDouble("protein"));
        meal.setCarbs(resultSet.getDouble("carbs"));
        meal.setFat(resultSet.getDouble("fat"));
        meal.setMealDate(resultSet.getDate("meal_date").toLocalDate());
        meal.setMealTime(resultSet.getTime("meal_time").toLocalTime());
        meal.setNotes(resultSet.getString("notes"));
        meal.setCompleted(resultSet.getBoolean("completed"));
        return meal;
    }
}
