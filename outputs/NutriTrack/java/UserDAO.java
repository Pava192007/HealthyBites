import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class UserDAO {
    public boolean registerUser(User user) {
        String sql = "INSERT INTO users (full_name, email, password, daily_goal) VALUES (?, ?, ?, ?)";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, user.getFullName());
            statement.setString(2, user.getEmail());
            statement.setString(3, user.getPassword());
            statement.setInt(4, user.getDailyGoal());

            return statement.executeUpdate() > 0;
        } catch (SQLException exception) {
            System.out.println("Registration failed: " + exception.getMessage());
            return false;
        }
    }

    public User login(String email, String password) {
        String sql = "SELECT user_id, full_name, email, daily_goal FROM users WHERE email = ? AND password = ?";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, email);
            statement.setString(2, password);

            try (ResultSet resultSet = statement.executeQuery()) {
                if (resultSet.next()) {
                    User user = new User();
                    user.setUserId(resultSet.getInt("user_id"));
                    user.setFullName(resultSet.getString("full_name"));
                    user.setEmail(resultSet.getString("email"));
                    user.setDailyGoal(resultSet.getInt("daily_goal"));
                    return user;
                }
            }
        } catch (SQLException exception) {
            System.out.println("Login failed: " + exception.getMessage());
        }
        return null;
    }

    public boolean updateProfile(User user) {
        String sql = "UPDATE users SET full_name = ?, age = ?, gender = ?, height_cm = ?, weight_kg = ?, daily_goal = ? WHERE user_id = ?";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, user.getFullName());
            statement.setInt(2, user.getAge());
            statement.setString(3, user.getGender());
            statement.setDouble(4, user.getHeightCm());
            statement.setDouble(5, user.getWeightKg());
            statement.setInt(6, user.getDailyGoal());
            statement.setInt(7, user.getUserId());

            return statement.executeUpdate() > 0;
        } catch (SQLException exception) {
            System.out.println("Profile update failed: " + exception.getMessage());
            return false;
        }
    }

    public boolean changePassword(int userId, String newPassword) {
        String sql = "UPDATE users SET password = ? WHERE user_id = ?";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, newPassword);
            statement.setInt(2, userId);
            return statement.executeUpdate() > 0;
        } catch (SQLException exception) {
            System.out.println("Password change failed: " + exception.getMessage());
            return false;
        }
    }
}
