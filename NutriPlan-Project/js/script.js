
// ========================================
// 1. Global Variables
// ========================================

const BASE_URL = "https://nutriplan-api.vercel.app";

let meals = [];
let currentCategory = "all";
let currentPage = 1;
let totalPages = 1;
let totalResults = 0;
let searchTimer;


// ========================================
// 2. Fetch Meals from API
// ========================================

async function fetchMeals(category = "all", page = 1) {

    try {

        const url = `${BASE_URL}/api/meals/search?q=${encodeURIComponent(category)}&page=${page}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        meals = data.results || [];

        currentPage = data.pagination.currentPage;
        totalPages = data.pagination.totalPages;
        totalResults = data.pagination.total;

        console.log("Total meals from API:", totalResults);
        console.log("Pagination:", data.pagination);
        console.log("Requested category:", category);
        console.log("Requested URL:", url);

        // Display categories when loading all meals
        if (category === "all" && page === 1) {
            displayCategories(meals, totalResults);
        }

        console.log("API Response:", data);

        displayMeals();

    } catch (error) {

        console.error("Error fetching meals:", error);

        const recipesContainer = document.getElementById("recipesContainer");

        if (recipesContainer) {

            recipesContainer.innerHTML = `
                <div class="col-12 text-center">
                    <p class="text-danger">
                        Sorry, we couldn't load the recipes.
                    </p>
                </div>
            `;

        }
    }
}


// ========================================
// 3. Display Meals
// ========================================


function displayMeals() {

    const recipesContainer = document.getElementById("recipesContainer");

    if (!recipesContainer) {
        console.error("recipesContainer was not found");
        return;
    }

    if (!meals || meals.length === 0) {

        recipesContainer.innerHTML = `
            <div class="col-12 text-center">
                <p>No recipes found.</p>
            </div>
        `;

        const resultsCount = document.getElementById("resultsCount");

        if (resultsCount) {
            resultsCount.textContent = "0 Recipes";
        }

        return;
    }

    const recipesHTML = meals.map((meal) => {

        const ingredientsCount = meal.ingredients
            ? meal.ingredients.length
            : 0;

        const description = meal.instructions
            ? meal.instructions.slice(0, 2).join(" ")
            : "No description available.";

        return `
            <div class="col-md-6 col-lg-4">

                <div
                    class="recipe-card"
                    data-meal-id="${meal.id}"
                    role="button"
                    tabindex="0"
                    aria-label="View ${meal.name} recipe"
                >

                    <div class="recipe-image">

                        <img
                            src="${meal.thumbnail || 'https://placehold.co/600x400?text=No+Image'}"
                            alt="${meal.name || 'Recipe image'}"
                            onerror="this.onerror=null; this.src='https://placehold.co/600x400?text=No+Image'"
                        >

                        <span class="recipe-category">
                            ${meal.category || "Other"}
                        </span>

                    </div>

                    <div class="recipe-content">

                        <div class="recipe-title-row">

                            <h5 class="recipe-title">
                                ${meal.name || "Recipe"}
                            </h5>


                        </div>

                        <div class="recipe-list-meta">

                            <span class="meta-category">
                                ${meal.category || "Other"}
                            </span>

                            <span>
                                📍 ${meal.area || "Unknown Area"}
                            </span>

                            <span>
                                ♟ ${ingredientsCount}
                            </span>

                        </div>

                        <p class="recipe-description">
                            ${description}
                        </p>

                        <button
                            type="button"
                            class="view-recipe-btn"
                        >
                            View recipe →
                        </button>

                    </div>

                </div>

            </div>
        `;

    }).join("");

    recipesContainer.innerHTML = recipesHTML;

    const resultsCount = document.getElementById("resultsCount");

    if (resultsCount) {
        resultsCount.textContent = `${totalResults} Recipes`;
    }
}



// ========================================
// 4. Handle Recipe Card Click
// ========================================

function handleRecipeClick(event) {

    // Ignore clicks on the favorite button
    if (event.target.closest(".favorite-icon")) {
        return;
    }

    const recipeCard = event.target.closest(".recipe-card");

    if (!recipeCard) {
        return;
    }

    const mealId = recipeCard.dataset.mealId;

    showRecipeDetails(mealId);
}


// ========================================
// 5. Show Recipe Details
// ========================================

function showRecipeDetails(mealId) {

    const selectedMeal = meals.find((meal) => {
        return String(meal.id) === String(mealId);
    });

    if (!selectedMeal) {
        console.error("Recipe not found");
        return;
    }

    // Get HTML Elements
    const modal = document.getElementById("recipeModal");

    const modalTitle = document.getElementById("recipeModalLabel");
    const modalImage = document.getElementById("modalRecipeImage");

    const modalCategory = document.getElementById("modalCategory");
    const modalArea = document.getElementById("modalArea");

    const modalIngredients = document.getElementById("modalIngredients");
    const modalInstructions = document.getElementById("modalInstructions");

    const youtubeLink = document.getElementById("youtubeLink");
    const sourceLink = document.getElementById("sourceLink");


    // Display Basic Recipe Information

    modalTitle.textContent = selectedMeal.name || "Recipe Details";

    modalImage.src = selectedMeal.thumbnail ||
        "https://placehold.co/600x400?text=No+Image";

    modalImage.alt = selectedMeal.name || "Recipe image";

    modalImage.onerror = function () {
        this.onerror = null;
        this.src = "https://placehold.co/600x400?text=No+Image";
    };

    modalCategory.textContent = selectedMeal.category || "";
    modalArea.textContent = selectedMeal.area || "";


    // YouTube Link

    if (selectedMeal.youtube) {

        youtubeLink.href = selectedMeal.youtube;
        youtubeLink.hidden = false;

    } else {

        youtubeLink.removeAttribute("href");
        youtubeLink.hidden = true;
    }


    // Source Link

    if (selectedMeal.source) {

        sourceLink.href = selectedMeal.source;
        sourceLink.hidden = false;

    } else {

        sourceLink.removeAttribute("href");
        sourceLink.hidden = true;
    }


    // Display Ingredients

    if (
        selectedMeal.ingredients &&
        selectedMeal.ingredients.length > 0
    ) {

        modalIngredients.innerHTML = selectedMeal.ingredients.map((item) => {

            return `
                <div class="ingredient-item">
                    <span>${item.ingredient}</span>
                    <span>${item.measure || ""}</span>
                </div>
            `;

        }).join("");

    } else {

        modalIngredients.innerHTML = `
            <p>No ingredients available.</p>
        `;
    }


    // Display Instructions

    if (
        selectedMeal.instructions &&
        selectedMeal.instructions.length > 0
    ) {

        modalInstructions.innerHTML = selectedMeal.instructions.map((step) => {

            return `<li>${step}</li>`;

        }).join("");

    } else {

        modalInstructions.innerHTML = `
            <li>No instructions available.</li>
        `;
    }


    // Show Modal
    const recipeModal = bootstrap.Modal.getOrCreateInstance(modal);

    recipeModal.show();
}


// ========================================
// 6. Copy Ingredients
// ========================================

async function copyIngredients() {

    const modalTitle = document.getElementById("recipeModalLabel");

    const selectedMeal = meals.find((meal) => {
        return meal.name === modalTitle.textContent;
    });

    if (!selectedMeal || !selectedMeal.ingredients) {
        return;
    }

    const ingredientsText = selectedMeal.ingredients.map((item) => {

        return `${item.ingredient} - ${item.measure || ""}`;

    }).join("\n");

    const textToCopy = `
${selectedMeal.name}

Ingredients:
${ingredientsText}
    `.trim();

    try {

        await navigator.clipboard.writeText(textToCopy);

        alert("Ingredients copied successfully!");

    } catch (error) {

        // Fallback for browsers where Clipboard API is unavailable
        const textArea = document.createElement("textarea");

        textArea.value = textToCopy;
        document.body.appendChild(textArea);

        textArea.select();
        document.execCommand("copy");

        textArea.remove();

        alert("Ingredients copied!");
    }
}


// ========================================
// 7. Initial Page Load
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    fetchMeals();

    const categoryList = document.getElementById("categoryList");

    if (categoryList) {

        categoryList.addEventListener("click", function (event) {

            const categoryButton = event.target.closest(".category-chip");

            if (!categoryButton) return;

            filterByCategory(categoryButton.dataset.category);

        });
    }


    const recipesContainer = document.getElementById("recipesContainer");

    if (recipesContainer) {
        recipesContainer.addEventListener("click", handleRecipeClick);
    }


    const copyIngredientsBtn = document.getElementById("copyIngredientsBtn");

    if (copyIngredientsBtn) {
        copyIngredientsBtn.addEventListener("click", copyIngredients);
    }


    const categorySelect = document.getElementById("categorySelect");

    if (categorySelect) {

        categorySelect.addEventListener("change", function () {
            filterByCategory(categorySelect.value);
        });
    }

    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", searchMeals);
    }


const gridViewBtn = document.getElementById("gridView");
const listViewBtn = document.getElementById("listView");

// Grid View
gridViewBtn.addEventListener("click", function () {

    recipesContainer.classList.remove("list-view");

    gridViewBtn.classList.add("active");
    listViewBtn.classList.remove("active");

});

// List View
listViewBtn.addEventListener("click", function () {

    recipesContainer.classList.add("list-view");

    listViewBtn.classList.add("active");
    gridViewBtn.classList.remove("active");

});



});


// ========================================
// 8. Display Categories
// ========================================

function displayCategories(mealsList, totalAll) {

    const categoryList = document.getElementById("categoryList");
    const categorySelect = document.getElementById("categorySelect");

    if (!categoryList || !categorySelect) {
        return;
    }

    // Count meals in each category
    const categoryCounts = {};

    mealsList.forEach(meal => {

        const category = meal.category;

        if (category) {
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
        }

    });


    // Get unique categories
    const categories = Object.keys(categoryCounts);


    // Clear existing category chips
    categoryList.innerHTML = "";


    // Create All category button
    const allButton = document.createElement("button");

    allButton.className = "category-chip active";
    allButton.type = "button";
    allButton.dataset.category = "all";
    allButton.innerHTML = `All <span>${totalAll}</span>`;

    categoryList.appendChild(allButton);


    // Create category buttons
    categories.forEach(category => {

        const button = document.createElement("button");

        button.className = "category-chip";
        button.type = "button";
        button.dataset.category = category;

        button.innerHTML = `${category} <span>${categoryCounts[category]}</span>`;

        categoryList.appendChild(button);

    });


    // Populate category dropdown
    categorySelect.innerHTML = `
        <option value="all">All Categories</option>
    `;

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categorySelect.appendChild(option);

    });

}


// ========================================
// 9. Filter Meals By Category
// ========================================

function filterByCategory(category) {

    const categorySelect = document.getElementById("categorySelect");
    const categoryList = document.getElementById("categoryList");

    // Use the selected dropdown value if no category is passed
    const selectedCategory = category || categorySelect.value;

    currentCategory = selectedCategory;

    // Synchronize the dropdown
    categorySelect.value = selectedCategory;


    // Update the active category chip
    const categoryButtons = categoryList.querySelectorAll(".category-chip");

    categoryButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === selectedCategory
        );

    });


    // Fetch meals for the selected category
    fetchMeals(currentCategory, 1);

}




function searchMeals() {

    const searchInput = document.getElementById("searchInput");

    const searchValue = searchInput.value.trim();

    // Clear the previous timer
    clearTimeout(searchTimer);

    // Start a new timer
    searchTimer = setTimeout(() => {

        fetchMeals(searchValue || "all", 1);

    }, 500);

}

