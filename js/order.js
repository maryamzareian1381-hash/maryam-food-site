document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("order-form");
    const foodChoice = document.getElementById("food-choice");
    const result = document.getElementById("form-result");
if (!form) return;
if (!foodChoice) return;
if (!result) return;
    async function loadFoods() {
        try {
            const response = await fetch("/api/foods");

            if (!response.ok) {
                throw new Error("Could not load foods");
            }

            const foods = await response.json();

            foodChoice.innerHTML = '<option value="">Select food</option>';

            foods.filter(function (food) {
                return food.IsAvailable;
            }).forEach(function (food) {
                const option = document.createElement("option");
                option.value = food.FoodID;
                option.textContent = food.FoodName + " - " +
                    Number(food.Price).toLocaleString() + " Toman";

                foodChoice.appendChild(option);
            });

        } catch (error) {
            console.error(error);
            result.textContent = "Could not load foods.";
        }
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const button = form.querySelector('button[type="submit"]');

        if (button) button.disabled = true;

        result.textContent = "Submitting...";

        try {
            const data = {
                FullName: document.getElementById("customer-name").value.trim(),
                Phone: document.getElementById("customer-phone").value.trim(),
                Address: document.getElementById("delivery-address").value.trim(),
                FoodID: Number(foodChoice.value),
                Quantity: Number(document.getElementById("food-count").value),
                Note: document.getElementById("order-note").value.trim()
            };

            const response = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            const answer = await response.json();

            if (!response.ok) {
                throw new Error(answer.message || "Order failed");
            }

            result.textContent = "Order registered. Order ID: " +
                answer.OrderID + " | Total: " +
                Number(answer.TotalAmount).toLocaleString();

            form.reset();

        } catch (error) {
            console.error(error);
            result.textContent = error.message;

        } finally {
            if (button) button.disabled = false;
        }
    });

    loadFoods();
});