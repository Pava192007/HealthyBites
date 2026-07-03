const STORAGE = {
  user: "nutritrack_user",
  meals: "nutritrack_meals",
  profile: "nutritrack_profile",
  theme: "nutritrack_theme"
};

const today = new Date().toISOString().slice(0, 10);
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

document.addEventListener("DOMContentLoaded", () => {
  seedDemoData();
  applyTheme();
  bindAuth();
  bindGlobalButtons();
  initMealForm();
  renderDashboard();
  renderMealsPage();
  initProfile();
  renderReports();
});

function read(key, fallback) {
  return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seedDemoData() {
  if (!localStorage.getItem(STORAGE.user)) {
    write(STORAGE.user, { name: "Demo User", email: "demo@nutritrack.com", password: "demo123" });
  }
  if (!localStorage.getItem(STORAGE.profile)) {
    write(STORAGE.profile, { name: "Demo User", age: 24, gender: "Other", height: 170, weight: 68, goal: 2200 });
  }
  if (!localStorage.getItem(STORAGE.meals)) {
    write(STORAGE.meals, [
      { id: 1, name: "Oats with Banana", category: "Breakfast", calories: 420, protein: 16, carbs: 62, fat: 10, date: today, time: "08:30", notes: "Added chia seeds", completed: true },
      { id: 2, name: "Paneer Rice Bowl", category: "Lunch", calories: 680, protein: 32, carbs: 78, fat: 24, date: today, time: "13:10", notes: "High protein lunch", completed: false },
      { id: 3, name: "Fruit Yogurt", category: "Snack", calories: 220, protein: 12, carbs: 30, fat: 5, date: today, time: "17:00", notes: "No added sugar", completed: false },
      { id: 4, name: "Dal, Roti and Salad", category: "Dinner", calories: 540, protein: 24, carbs: 70, fat: 14, date: offsetDate(-1), time: "20:00", notes: "Light dinner", completed: true }
    ]);
  }
}

function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function toast(message) {
  const host = $("#toastHost");
  if (!host) return;
  const note = document.createElement("div");
  note.className = "toast-note";
  note.textContent = message;
  host.appendChild(note);
  setTimeout(() => note.remove(), 2800);
}

function bindAuth() {
  $("#loginForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const user = read(STORAGE.user, {});
    const email = $("#loginEmail").value.trim();
    const password = $("#loginPassword").value;
    if (email === user.email && password === user.password) {
      sessionStorage.setItem("nutritrack_logged_in", "true");
      location.href = "dashboard.html";
    } else {
      toast("Invalid email or password.");
    }
  });

  $("[data-demo-fill]")?.addEventListener("click", () => {
    $("#loginEmail").value = "demo@nutritrack.com";
    $("#loginPassword").value = "demo123";
    toast("Demo credentials filled.");
  });

  $("#registerForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const user = { name: $("#regName").value.trim(), email: $("#regEmail").value.trim(), password: $("#regPassword").value };
    write(STORAGE.user, user);
    write(STORAGE.profile, { name: user.name, age: "", gender: "Other", height: "", weight: "", goal: 2200 });
    toast("Registration successful. Please login.");
    setTimeout(() => location.href = "login.html", 900);
  });
}

function bindGlobalButtons() {
  $("[data-logout]")?.addEventListener("click", () => {
    sessionStorage.removeItem("nutritrack_logged_in");
    location.href = "login.html";
  });
  $("[data-theme-toggle]")?.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    sessionStorage.setItem(STORAGE.theme, next);
    applyTheme();
  });
}

function applyTheme() {
  document.body.classList.toggle("dark", sessionStorage.getItem(STORAGE.theme) === "dark");
}

function getMeals() {
  return read(STORAGE.meals, []);
}

function saveMeals(meals) {
  write(STORAGE.meals, meals);
}

function initMealForm() {
  const form = $("#mealForm");
  if (!form) return;
  $("#mealDate").value = today;
  $("#mealTime").value = new Date().toTimeString().slice(0, 5);
  const params = new URLSearchParams(location.search);
  const editId = Number(params.get("id"));
  if (editId) {
    const meal = getMeals().find((item) => item.id === editId);
    if (meal) {
      $("#mealFormTitle").textContent = "Edit Meal";
      $("#mealId").value = meal.id;
      $("#mealName").value = meal.name;
      $("#mealCategory").value = meal.category;
      $("#mealCalories").value = meal.calories;
      $("#mealProtein").value = meal.protein;
      $("#mealCarbs").value = meal.carbs;
      $("#mealFat").value = meal.fat;
      $("#mealDate").value = meal.date;
      $("#mealTime").value = meal.time;
      $("#mealNotes").value = meal.notes || "";
    }
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const meals = getMeals();
    const id = Number($("#mealId").value) || Date.now();
    const meal = {
      id,
      name: $("#mealName").value.trim(),
      category: $("#mealCategory").value,
      calories: Number($("#mealCalories").value),
      protein: Number($("#mealProtein").value),
      carbs: Number($("#mealCarbs").value),
      fat: Number($("#mealFat").value),
      date: $("#mealDate").value,
      time: $("#mealTime").value,
      notes: $("#mealNotes").value.trim(),
      completed: meals.find((item) => item.id === id)?.completed || false
    };
    const index = meals.findIndex((item) => item.id === id);
    if (index >= 0) meals[index] = meal; else meals.push(meal);
    saveMeals(meals);
    toast(index >= 0 ? "Meal updated." : "Meal added.");
    setTimeout(() => location.href = "meals.html", 700);
  });
}

function renderDashboard() {
  if (!$("#dashCalories")) return;
  const profile = read(STORAGE.profile, { goal: 2200, name: "User" });
  const todaysMeals = getMeals().filter((meal) => meal.date === today);
  const totals = sumMeals(todaysMeals);
  const completed = todaysMeals.filter((meal) => meal.completed).length;
  const remaining = Math.max(Number(profile.goal || 0) - totals.calories, 0);
  const percent = profile.goal ? Math.min(Math.round((totals.calories / profile.goal) * 100), 100) : 0;

  $("#welcomeText").textContent = `Welcome, ${profile.name || "User"}`;
  $("#dashCalories").textContent = totals.calories;
  $("#dashRemaining").textContent = `${remaining} remaining`;
  $("#dashMeals").textContent = todaysMeals.length;
  $("#dashCompleted").textContent = completed;
  $("#dashPending").textContent = todaysMeals.length - completed;
  $("#caloriePercent").textContent = `${percent}%`;
  $("#calorieRing").style.background = `conic-gradient(var(--coral) ${percent * 3.6}deg, rgba(27,67,50,0.12) 0deg)`;
  updateMacroBars(totals);
  $("#todayMeals").innerHTML = todaysMeals.length ? todaysMeals.map(mealCard).join("") : emptyState("No meals logged yet", "Add your first meal to see today's summary.");
  bindCompleteToggles();
}

function updateMacroBars(totals) {
  const macroTotal = totals.protein + totals.carbs + totals.fat || 1;
  $("#macroTotal") && ($("#macroTotal").textContent = `${macroTotal} g`);
  $("#proteinValue") && ($("#proteinValue").textContent = `${totals.protein}g`);
  $("#carbsValue") && ($("#carbsValue").textContent = `${totals.carbs}g`);
  $("#fatValue") && ($("#fatValue").textContent = `${totals.fat}g`);
  $("#proteinBar") && ($("#proteinBar").style.width = `${(totals.protein / macroTotal) * 100}%`);
  $("#carbsBar") && ($("#carbsBar").style.width = `${(totals.carbs / macroTotal) * 100}%`);
  $("#fatBar") && ($("#fatBar").style.width = `${(totals.fat / macroTotal) * 100}%`);
}

function sumMeals(meals) {
  return meals.reduce((acc, meal) => ({
    calories: acc.calories + Number(meal.calories || 0),
    protein: acc.protein + Number(meal.protein || 0),
    carbs: acc.carbs + Number(meal.carbs || 0),
    fat: acc.fat + Number(meal.fat || 0)
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function renderMealsPage() {
  if (!$("#mealTable")) return;
  ["searchMeal", "categoryFilter", "dateFilter", "sortMeals"].forEach((id) => $(`#${id}`)?.addEventListener("input", renderMealTable));
  $("#deleteSelected")?.addEventListener("click", () => requestDelete(getSelectedMealIds()));
  renderMealTable();
}

function renderMealTable() {
  let meals = getMeals();
  const search = $("#searchMeal").value.toLowerCase();
  const category = $("#categoryFilter").value;
  const date = $("#dateFilter").value;
  const sort = $("#sortMeals").value;
  meals = meals.filter((meal) => meal.name.toLowerCase().includes(search));
  if (category) meals = meals.filter((meal) => meal.category === category);
  if (date) meals = meals.filter((meal) => meal.date === date);
  meals.sort((a, b) => {
    if (sort === "calAsc") return a.calories - b.calories;
    if (sort === "calDesc") return b.calories - a.calories;
    if (sort === "dateAsc") return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
    return `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`);
  });
  $("#mealTable").innerHTML = meals.length ? tableMarkup(meals) : emptyState("No matching meals", "Try a different search or filter.");
  bindCompleteToggles();
  $$("[data-delete-id]").forEach((button) => button.addEventListener("click", () => requestDelete([Number(button.dataset.deleteId)])));
}

function tableMarkup(meals) {
  return `<table><thead><tr><th></th><th>Status</th><th>Meal</th><th>Category</th><th>Calories</th><th>Macros</th><th>Date</th><th>Actions</th></tr></thead><tbody>${meals.map((meal) => `
    <tr class="${meal.completed ? "done" : ""}">
      <td><input type="checkbox" class="selectMeal" value="${meal.id}"></td>
      <td><input type="checkbox" data-complete-id="${meal.id}" ${meal.completed ? "checked" : ""}></td>
      <td><strong class="meal-title">${meal.name}</strong><br><small>${meal.notes || "No notes"}</small></td>
      <td><span class="badge-category ${meal.category}">${meal.category}</span></td>
      <td>${meal.calories}</td>
      <td>${meal.protein}P / ${meal.carbs}C / ${meal.fat}F</td>
      <td>${meal.date}<br><small>${meal.time}</small></td>
      <td><div class="icon-actions"><button class="icon-btn" title="Edit" onclick="location.href='addMeal.html?id=${meal.id}'">✎</button><button class="icon-btn" title="Delete" data-delete-id="${meal.id}">×</button></div></td>
    </tr>`).join("")}</tbody></table>`;
}

function mealCard(meal) {
  return `<div class="meal-item ${meal.completed ? "done" : ""}"><input type="checkbox" data-complete-id="${meal.id}" ${meal.completed ? "checked" : ""}><div><div class="meal-title">${meal.name}</div><small>${meal.calories} calories • ${meal.protein}g protein</small></div><span class="badge-category ${meal.category}">${meal.category}</span></div>`;
}

function bindCompleteToggles() {
  $$("[data-complete-id]").forEach((box) => box.addEventListener("change", () => {
    const meals = getMeals();
    const meal = meals.find((item) => item.id === Number(box.dataset.completeId));
    if (meal) meal.completed = box.checked;
    saveMeals(meals);
    toast(box.checked ? "Meal completed." : "Meal marked pending.");
    if ($("#dashCalories")) renderDashboard();
    if ($("#mealTable")) renderMealTable();
  }));
}

function getSelectedMealIds() {
  return $$(".selectMeal:checked").map((box) => Number(box.value));
}

function requestDelete(ids) {
  if (!ids.length) return toast("Select at least one meal.");
  const modal = $("#confirmModal");
  modal.hidden = false;
  $("[data-cancel-delete]").onclick = () => modal.hidden = true;
  $("[data-confirm-delete]").onclick = () => {
    saveMeals(getMeals().filter((meal) => !ids.includes(meal.id)));
    modal.hidden = true;
    toast("Meal deleted.");
    renderMealTable();
  };
}

function initProfile() {
  const form = $("#profileForm");
  if (!form) return;
  const profile = read(STORAGE.profile, {});
  $("#profileName").value = profile.name || "";
  $("#profileAge").value = profile.age || "";
  $("#profileGender").value = profile.gender || "Other";
  $("#profileHeight").value = profile.height || "";
  $("#profileWeight").value = profile.weight || "";
  $("#profileGoal").value = profile.goal || 2200;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    write(STORAGE.profile, {
      name: $("#profileName").value.trim(),
      age: Number($("#profileAge").value),
      gender: $("#profileGender").value,
      height: Number($("#profileHeight").value),
      weight: Number($("#profileWeight").value),
      goal: Number($("#profileGoal").value)
    });
    toast("Profile updated.");
  });
}

function renderReports() {
  if (!$("#weeklyChart") || typeof Chart === "undefined") return;
  const daily = caloriesByDate(30);
  const week = daily.slice(-7);
  const values = week.map((item) => item.calories);
  $("#avgCalories").textContent = Math.round(values.reduce((a, b) => a + b, 0) / (values.length || 1));
  $("#highCalories").textContent = values.length ? Math.max(...values) : 0;
  $("#lowCalories").textContent = values.length ? Math.min(...values) : 0;
  chart("weeklyChart", "bar", week.map((item) => item.label), values);
  chart("monthlyChart", "line", daily.map((item) => item.label), daily.map((item) => item.calories));
}

function caloriesByDate(days) {
  const meals = getMeals();
  return Array.from({ length: days }, (_, index) => {
    const date = offsetDate(index - days + 1);
    return { date, label: date.slice(5), calories: sumMeals(meals.filter((meal) => meal.date === date)).calories };
  });
}

function chart(id, type, labels, data) {
  new Chart($(`#${id}`), {
    type,
    data: { labels, datasets: [{ label: "Calories", data, borderColor: "#FF6B5D", backgroundColor: "rgba(255,107,93,0.35)", tension: 0.35, borderRadius: 8 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
  });
}

function emptyState(title, text) {
  return `<div class="empty-state"><div style="font-size:2rem">◌</div><b>${title}</b><p>${text}</p></div>`;
}
