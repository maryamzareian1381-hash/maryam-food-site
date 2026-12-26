document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector("form.reservation");

    if (!form) {
        console.error("فرم رزرو پیدا نشد.");
        return;
    }

    // ساخت محل نمایش پیام داخل فرم
    let message = document.getElementById("reservation-message");

    if (!message) {
        message = document.createElement("p");
        message.id = "reservation-message";
        message.style.padding = "12px";
        message.style.marginTop = "12px";
        message.style.borderRadius = "10px";
        message.style.display = "none";

        form.appendChild(message);
    }

    function showMessage(text, success) {
        message.textContent = text;
        message.style.display = "block";
        message.style.color = success ? "#176b36" : "#b42318";
        message.style.backgroundColor = success ? "#e8f7ed" : "#fff0ee";
    }

    // تبدیل اعداد فارسی و عربی به انگلیسی
    function englishDigits(value) {
        return value
            .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
            .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const nameInput = form.querySelector("#name");
        const phoneInput = form.querySelector("#phone");
        const guestsInput = form.querySelector("#guests");
        const dateInput = form.querySelector("#date");
        const timeInput = form.querySelector("#time");

        // بررسی وجود فیلدهای فرم
        if (
            !nameInput ||
            !phoneInput ||
            !guestsInput ||
            !dateInput ||
            !timeInput
        ) {
            showMessage("خطا در فیلدهای فرم رزرو رخ داده است.", false);
            console.error("شناسه‌های فرم با کد جاوااسکریپت مطابقت ندارند.");
            return;
        }

        const name = nameInput.value.trim();
        const phone = englishDigits(phoneInput.value.trim());
        const guests = guestsInput.value;
        const date = dateInput.value;
        const time = timeInput.value;

        // بررسی تکمیل اطلاعات
        if (!name || !phone || !guests || !date || !time) {
            showMessage("لطفاً تمام اطلاعات رزرو را وارد کنید.", false);
            return;
        }

        // بررسی شماره موبایل
        if (!/^09\d{9}$/.test(phone)) {
            showMessage("شماره موبایل باید ۱۱ رقم و با 09 شروع شود.", false);
            return;
        }

        // بررسی تاریخ رزرو
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (new Date(date + "T00:00:00") < today) {
            showMessage("تاریخ رزرو نمی‌تواند مربوط به گذشته باشد.", false);
            return;
        }

        // اطلاعات رزرو
        const reservation = {
            name: name,
            phone: phone,
            guests: guests,
            date: date,
            time: time
        };

        // ذخیره رزرو در مرورگر
        try {
            const oldReservations = JSON.parse(
                localStorage.getItem("maryamReservations") || "[]"
            );

            oldReservations.push(reservation);

            localStorage.setItem(
                "maryamReservations",
                JSON.stringify(oldReservations)
            );

            showMessage("درخواست رزرو شما ثبت شد! 🌸", true);
            form.reset();

        } catch (error) {
            console.error("خطا در ذخیره رزرو:", error);
            showMessage("ذخیره رزرو انجام نشد. دوباره تلاش کنید.", false);
        }
    });
});
// پخش آهسته ویدئو هنگام اسکرول

document.addEventListener("DOMContentLoaded", function () {

    const video = document.getElementById("restaurantVideo");

    if (!video) return;

    // سرعت پخش ویدئو
    const slowSpeed = 0.65;

    video.pause();
    video.playbackRate = slowSpeed;

    const observer = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

            if (entry.isIntersecting) {

                video.playbackRate = slowSpeed;

                video.play().catch(function (error) {
                    console.log("پخش ویدئو انجام نشد:", error);
                });

            } else {

                video.pause();

            }

        });

    }, {
        threshold: 0.35
    });

    observer.observe(video);

});

// دریافت غذاها از دیتابیس و نمایش در منوی رستوران
document.addEventListener("DOMContentLoaded", async function () {

    const menuGrid = document.getElementById("menu-grid");

    if (!menuGrid) return;

    try {
        const response = await fetch("/api/foods");

        if (!response.ok) {
            throw new Error("خطا در دریافت غذاها");
        }

        const foods = await response.json();

        const localImages = {
            "کباب کوبیده": "images/kebab.jpg",
            "جوجه کباب زعفرانی": "images/chiken-kebab.jpg",
            "پیتزا مارگاریتا": "images/pizza.jpg",
            "سالاد سزار": "images/sizzar.jpg",
            "برگر ویژه رستوران": "images/brger.jpg",
            "دسر شکلاتی ویژه": "images/chocolate.jpg"
        };

        menuGrid.innerHTML = "";

        const availableFoods = foods.filter(food => food.IsAvailable);

        availableFoods.forEach(food => {

            const card = document.createElement("article");
            card.className = "food-card";

           const image = food.ImageURL ||localImages[food.FoodName]|| "images/miz.jpg";
            const price = Number(food.Price).toLocaleString("fa-IR");

            const imageWrap = document.createElement("div");
            imageWrap.className = "food-card__img-wrap";

            const img = document.createElement("img");
            img.className = "food-card__img";
            img.src = image;
            img.alt = food.FoodName;
            img.loading = "lazy";

            imageWrap.appendChild(img);

            const body = document.createElement("div");
            body.className = "food-card__body";

            const head = document.createElement("div");
            head.className = "food-card__head";

            const title = document.createElement("h3");
            title.className = "food-card__title";
            title.textContent = food.FoodName;

            const priceElement = document.createElement("span");
            priceElement.className = "food-card__price";
            priceElement.textContent = price + " تومان";

            head.appendChild(title);
            head.appendChild(priceElement);

            const description = document.createElement("p");
            description.className = "food-card__desc";
            description.textContent = food.Description || "";

            body.appendChild(head);
            body.appendChild(description);

            card.appendChild(imageWrap);
            card.appendChild(body);

            menuGrid.appendChild(card);
        });

        console.log("منوی غذا از دیتابیس دریافت شد.");

    } catch (error) {
        console.error("خطا در نمایش منوی غذا:", error);
    }

});