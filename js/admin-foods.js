(async function checkAdmin() {
    try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) { window.location.href = 'admin-login.html'; return; }
        const data = await res.json();
        if (!data.loggedIn || data.user.role !== 'admin') {
            window.location.href = 'admin-login.html';
        }
    } catch (e) {
        window.location.href = 'admin-login.html';
    }
})();
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("food-form");
    const list = document.getElementById("foods-list");
    const message = document.getElementById("message");

    let editingId = null;

    // نمایش پیام
    function showMessage(text, success = true) {
        if (!message) return;

        message.textContent = text;
        message.style.color = success ? "green" : "red";
    }

    // دریافت غذاها از دیتابیس
    async function loadFoods() {
        try {
            const response = await fetch("/api/foods");

            if (!response.ok) {
                throw new Error("خطا در دریافت غذاها");
            }

            const foods = await response.json();
            list.innerHTML = "";

            foods.forEach(food => {

                const item = document.createElement("div");
                item.className = "food-item";

                const title = document.createElement("h3");
                title.textContent = food.FoodName;

                const price = document.createElement("p");
                price.textContent =
                    "قیمت: " +
                    Number(food.Price).toLocaleString("fa-IR") +
                    " تومان";

                item.appendChild(title);
                item.appendChild(price);

                // دکمه ویرایش
                const edit = document.createElement("button");
                edit.textContent = "ویرایش";
                edit.className = "edit-btn";

                edit.addEventListener("click", function () {

                    document.getElementById("food-name").value =
                        food.FoodName;

                    document.getElementById("food-description").value =
                        food.Description || "";

                    document.getElementById("food-price").value =
                        food.Price;

                    document.getElementById("food-image").value =
                        food.ImageURL || "";

                    document.getElementById("food-category").value =
                        food.CategoryID;

                    editingId = food.FoodID;

                    form.querySelector(
                        "button[type='submit']"
                    ).textContent = "ذخیره ویرایش";

                    form.scrollIntoView({
                        behavior: "smooth"
                    });
                });

                item.appendChild(edit);

                // دکمه حذف
                const remove = document.createElement("button");
                remove.textContent = "حذف";
                remove.className = "delete-btn";

                remove.addEventListener("click", async function () {

                    if (!confirm("آیا از حذف این غذا مطمئن هستید؟")) {
                        return;
                    }

                    try {
                        const response = await fetch(
                            "/api/foods/" + food.FoodID,
                            { method: "DELETE" }
                        );

                        if (!response.ok) {
                            throw new Error("حذف غذا انجام نشد");
                        }

                        showMessage("غذا با موفقیت حذف شد.");
                        await loadFoods();

                    } catch (error) {
                        console.error(error);
                        showMessage(error.message, false);
                    }
                });

                item.appendChild(remove);
                list.appendChild(item);
            });

        } catch (error) {
            console.error(error);
            list.textContent = "خطا در دریافت غذاها از دیتابیس";
        }
    }

    // ثبت غذای جدید یا ویرایش غذا
    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const food = {
            FoodName: document.getElementById("food-name").value.trim(),
            Description: document.getElementById("food-description").value.trim(),
            Price: Number(document.getElementById("food-price").value),
            ImageURL: document.getElementById("food-image").value.trim(),
            CategoryID: Number(document.getElementById("food-category").value),
            IsAvailable: true
        };

        if (
            !food.FoodName ||
            !Number.isFinite(food.Price) ||
            food.Price <= 0 ||
            !Number.isInteger(food.CategoryID) ||
            food.CategoryID <= 0
        ) {
            showMessage("لطفاً اطلاعات غذا را درست وارد کنید.", false);
            return;
        }

        try {
            const response = await fetch(
                editingId
                    ? "/api/foods/" + editingId
                    : "/api/foods",
                {
                    method: editingId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(food)
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(
                    errorData.message || "ثبت یا ویرایش انجام نشد"
                );
            }

            showMessage(
                editingId
                    ? "غذا با موفقیت ویرایش شد."
                    : "غذای جدید با موفقیت ثبت شد."
            );

            editingId = null;
            form.reset();

            form.querySelector(
                "button[type='submit']"
            ).textContent = "ثبت غذا";

            await loadFoods();

        } catch (error) {
            console.error(error);
            showMessage(error.message, false);
        }
    });

    // بارگذاری اولیه
    loadFoods();
// دکمه خروج
document.addEventListener("DOMContentLoaded", function () {
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", async function () {
            await fetch("/api/auth/logout", { method: "POST" });
            window.location.href = "admin-login.html";
        });
    }
});
});
