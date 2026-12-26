document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("tracking-form");
    const result = document.getElementById("tracking-result");

    if (!form) return;
    if (!result) return;
form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const orderId = document.getElementById("order-id").value.trim();
        const phone = document.getElementById("phone").value.trim();

try {
            const response = await fetch("/api/orders/track", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    OrderID: Number(orderId),
                    Phone: phone
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert("Order not found");
                return;
            }
const order = data.order;

            document.getElementById("result-id").textContent = order.OrderID;

            result.querySelector(".meta-box:nth-child(2) strong").textContent = order.OrderStatus;

            result.querySelector(".result-note").textContent =
                "Food: " + order.FoodName +
                " | Quantity: " + order.Quantity;

            result.classList.add("show");

            result.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
} catch (error) {
            console.error(error);
            alert("Could not connect to server.");
        }
    });
});