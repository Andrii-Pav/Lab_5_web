const API_URL = 'http://localhost:3000/api/cars';

const typeImages = {
    sedan: "img/car1.jpg",
    coupe: "img/car2.jpg",
    hatchback: "img/car3.jpg",
    suv: "img/car4.jpg",
    wagon: "img/car5.jpg",
    other: "img/car1.jpg",
};
//HTTP-ЗАПИТ (GET)
async function fetchCars() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Помилка при завантаженні авто:", error);
        showModal("Не вдалося завантажити дані. Спробуйте оновити сторінку.");
        return [];
    }
}
//HTTP-ЗАПИТ (GET by ID)
async function fetchCarById(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Помилка при завантаженні авто ${id}:`, error);
        showModal("Не вдалося завантажити дані авто.");
        return null;
    }
}

function showModal(message, redirect = null) {
    const alertBox = document.querySelector(".form-alert");
    if (alertBox) {
        alertBox.style.display = "block";
        alertBox.textContent = message;
    } else {
        alert(message);
    }

    if (redirect) {
        setTimeout(() => {
            window.location.href = redirect;
        }, 1500);
    }
}

async function renderCars(filterText = "", sortExpensive = false) {
    const list = document.querySelector(".cars__list");
    if (!list) return;

    list.innerHTML = "<p>Завантаження авто...</p>";

    let cars = await fetchCars();

    if (filterText) {
        cars = cars.filter((car) =>
            (car.title || "").toLowerCase().includes(filterText.toLowerCase())
        );
    }
    if (sortExpensive) {
        cars.sort((a, b) => Number(b.expense || 0) - Number(a.expense || 0));
    }

    list.innerHTML = "";

    if (cars.length === 0) {
        list.innerHTML = "<p>Авто не знайдено.</p>";
    }

    cars.forEach((car) => {
        const article = document.createElement("article");
        article.className = "card car-card";

        article.innerHTML = `
            <div class="card__media">
                <img class="card__img" src="${car.img || typeImages[car.type] || "img/car1.jpg"}" alt="${car.title || ""}" />
            </div>
            <div class="card__body">
                <h3 class="card__title car-card__title">${car.title || ""}</h3>
                <p class="card__power car-card__power" style="opacity:.7">Expense: $${Number(car.expense || 0)}/day</p>
                <div class="card__actions">
                    <button class="btn-edit" data-id="${car.id}">Edit</button>
                    <button class="btn-remove" data-id="${car.id}">Remove</button>
                </div>
            </div>
        `;

        list.appendChild(article);
    });

    //HTTP-ЗАПИТ (DELETE)
    document.querySelectorAll(".btn-remove").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
            const id = e.target.dataset.id;
            if (confirm("Ви впевнені, що хочете видалити це авто?")) {
                try {
                    const response = await fetch(`${API_URL}/${id}`, {
                        method: 'DELETE'
                    });
                    if (!response.ok) {
                        throw new Error('Помилка видалення');
                    }

                    await renderCars(filterText, sortExpensive);
                } catch (error) {
                    console.error("Помилка видалення:", error);
                    showModal("Не вдалося видалити авто.");
                }
            }
        });
    });


    document.querySelectorAll(".btn-edit").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            const id = e.target.dataset.id;
            localStorage.setItem("editId", id);
            window.location.href = "edit-car.html";
        });
    });
}

function handleCreateForm() {
    const form = document.getElementById("createCarForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
            showModal("Будь ласка, заповніть усі поля коректно!");
            return;
        }
        //HTTP-ЗАПИТ (POST)
        const newCarData = {
            title: form.title.value,
            description: form.description.value,
            expense: Number(form.expense.value),
            type: form.type.value,
            img: typeImages[form.type.value] || "img/car1.jpg",
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newCarData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            showModal("Успішно створено!", "index.html");

        } catch (error) {
            console.error("Помилка створення:", error);
            showModal("Не вдалося створити авто. Спробуйте пізніше.");
        }
    });
}

async function handleEditForm() {
    const form = document.getElementById("editCarForm");
    if (!form) return;

    const id = localStorage.getItem("editId");
    if (!id) {
        showModal("Помилка: ID авто не знайдено.", "index.html");
        return;
    }

    const car = await fetchCarById(id);
    if (!car) {
        showModal("Не вдалося завантажити дані авто.", "index.html");
        return;
    }

    form.title.value = car.title || "";
    form.description.value = car.description || "";
    form.expense.value = Number(car.expense || 0);
    form.type.value = car.type || "";

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
            showModal("Будь ласка, заповніть усі поля коректно!");
            return;
        }
        //HTTP-ЗАПИТ (PUT)
        const updatedCarData = {
            title: form.title.value,
            description: form.description.value,
            expense: Number(form.expense.value),
            type: form.type.value,
            img: typeImages[form.type.value] || "img/car1.jpg",
        };

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedCarData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            localStorage.removeItem("editId");
            showModal("Успішно відредаговано!", "index.html");

        } catch (error) {
            console.error("Помилка оновлення:", error);
            showModal("Не вдалося оновити дані авто.");
        }
    });
}

async function handleIndexControls() {
    const searchForm = document.querySelector(".search-form");
    const sortCheckbox = document.getElementById("sortByPower");
    const countButton = document.getElementById("btn-count");

    await renderCars("", sortCheckbox ? sortCheckbox.checked : false);

    if (searchForm) {
        searchForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const searchInput = searchForm.querySelector(".search-form__input").value;
            await renderCars(searchInput, !!(sortCheckbox && sortCheckbox.checked));
        });
        searchForm.addEventListener("reset", async () => {
            await renderCars("", !!(sortCheckbox && sortCheckbox.checked));
        });
    }

    if (sortCheckbox) {
        sortCheckbox.addEventListener("change", async () => {
            const searchInput = searchForm
                ? searchForm.querySelector(".search-form__input").value
                : "";
            await renderCars(searchInput, sortCheckbox.checked);
        });
    }

    if (countButton) {
        countButton.addEventListener("click", () => countExpenses());
    }
}

async function countExpenses() {
    const cars = await fetchCars();
    const total = cars.reduce((sum, c) => sum + Number(c.expense || 0), 0);
    const value = document.querySelector(".controls__total-value");
    if (value) value.textContent = `$${total}`;
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("createCarForm")) {
        handleCreateForm();
    } else if (document.getElementById("editCarForm")) {
        handleEditForm();
    } else if (document.querySelector(".cars__list")) {
        handleIndexControls();
    }
});