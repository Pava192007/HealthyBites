import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Scanner;

public class Main {
    private static final Scanner scanner = new Scanner(System.in);
    private static final UserDAO userDAO = new UserDAO();
    private static final MealDAO mealDAO = new MealDAO();

    public static void main(String[] args) {
        System.out.println("NutriTrack - Java JDBC Console Demo");
        User user = loginOrRegister();

        if (user == null) {
            System.out.println("Please try again.");
            return;
        }

        boolean running = true;
        while (running) {
            System.out.println("\n1. Add Meal");
            System.out.println("2. View Meals");
            System.out.println("3. Search Meals");
            System.out.println("4. Update Meal Completion");
            System.out.println("5. Delete Meal");
            System.out.println("6. Weekly Report");
            System.out.println("7. Exit");
            System.out.print("Choose option: ");

            int choice = Integer.parseInt(scanner.nextLine());
            switch (choice) {
                case 1 -> addMeal(user.getUserId());
                case 2 -> printMeals(mealDAO.getMealsByUser(user.getUserId()));
                case 3 -> searchMeals(user.getUserId());
                case 4 -> updateCompletion();
                case 5 -> deleteMeal();
                case 6 -> mealDAO.printWeeklyReport(user.getUserId());
                case 7 -> running = false;
                default -> System.out.println("Invalid option.");
            }
        }
    }

    private static User loginOrRegister() {
        System.out.println("1. Login");
        System.out.println("2. Register");
        System.out.print("Choose option: ");
        int option = Integer.parseInt(scanner.nextLine());

        if (option == 2) {
            System.out.print("Full name: ");
            String name = scanner.nextLine();
            System.out.print("Email: ");
            String email = scanner.nextLine();
            System.out.print("Password: ");
            String password = scanner.nextLine();
            User newUser = new User(name, email, password, 2200);
            if (userDAO.registerUser(newUser)) {
                System.out.println("Registered successfully. Login now.");
            }
        }

        System.out.print("Email: ");
        String email = scanner.nextLine();
        System.out.print("Password: ");
        String password = scanner.nextLine();
        return userDAO.login(email, password);
    }

    private static void addMeal(int userId) {
        System.out.print("Meal name: ");
        String name = scanner.nextLine();
        System.out.print("Category id (1 Breakfast, 2 Lunch, 3 Dinner, 4 Snack): ");
        int categoryId = Integer.parseInt(scanner.nextLine());
        System.out.print("Calories: ");
        int calories = Integer.parseInt(scanner.nextLine());
        System.out.print("Protein: ");
        double protein = Double.parseDouble(scanner.nextLine());
        System.out.print("Carbs: ");
        double carbs = Double.parseDouble(scanner.nextLine());
        System.out.print("Fat: ");
        double fat = Double.parseDouble(scanner.nextLine());
        System.out.print("Notes: ");
        String notes = scanner.nextLine();

        Meal meal = new Meal(userId, categoryId, name, calories, protein, carbs, fat, LocalDate.now(), LocalTime.now().withNano(0), notes);
        System.out.println(mealDAO.addMeal(meal) ? "Meal added." : "Meal not added.");
    }

    private static void searchMeals(int userId) {
        System.out.print("Search keyword: ");
        String keyword = scanner.nextLine();
        printMeals(mealDAO.searchMeals(userId, keyword));
    }

    private static void updateCompletion() {
        System.out.print("Meal id: ");
        int mealId = Integer.parseInt(scanner.nextLine());
        System.out.print("Completed? true/false: ");
        boolean completed = Boolean.parseBoolean(scanner.nextLine());
        System.out.println(mealDAO.updateCompletion(mealId, completed) ? "Status updated." : "Status not updated.");
    }

    private static void deleteMeal() {
        System.out.print("Meal id: ");
        int mealId = Integer.parseInt(scanner.nextLine());
        System.out.println(mealDAO.deleteMeal(mealId) ? "Meal deleted." : "Meal not deleted.");
    }

    private static void printMeals(List<Meal> meals) {
        if (meals.isEmpty()) {
            System.out.println("No meals found.");
            return;
        }
        for (Meal meal : meals) {
            System.out.println(meal.getMealId() + " | " + meal.getMealName() + " | " + meal.getCategoryName() + " | " + meal.getCalories() + " calories | completed: " + meal.isCompleted());
        }
    }
}
