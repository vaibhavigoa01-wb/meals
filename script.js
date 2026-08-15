/* =========================================
   THEMEALDB API
========================================= */

/*
    TheMealDB free development API key = 1

    Search:
    search.php?s=mealname

    Random:
    random.php

    Full recipe:
    lookup.php?i=mealID
*/

const API_URL =
    "https://www.themealdb.com/api/json/v1/1/";



/* =========================================
   DOM ELEMENTS
========================================= */

const searchInput =
    document.getElementById(
        "searchInput"
    );

const searchBtn =
    document.getElementById(
        "searchBtn"
    );

const randomBtn =
    document.getElementById(
        "randomBtn"
    );

const loader =
    document.getElementById(
        "loader"
    );

const recipeContainer =
    document.getElementById(
        "recipeContainer"
    );

const welcomeScreen =
    document.getElementById(
        "welcomeScreen"
    );

const statusMessage =
    document.getElementById(
        "statusMessage"
    );

const mealImage =
    document.getElementById(
        "mealImage"
    );

const mealName =
    document.getElementById(
        "mealName"
    );

const mealCategory =
    document.getElementById(
        "mealCategory"
    );

const mealArea =
    document.getElementById(
        "mealArea"
    );

const ingredientsList =
    document.getElementById(
        "ingredientsList"
    );

const instructions =
    document.getElementById(
        "instructions"
    );

const youtubeBtn =
    document.getElementById(
        "youtubeBtn"
    );

const copyIngredientsBtn =
    document.getElementById(
        "copyIngredientsBtn"
    );

const copyMessage =
    document.getElementById(
        "copyMessage"
    );

const favoriteBtn =
    document.getElementById(
        "favoriteBtn"
    );

const favoriteText =
    document.getElementById(
        "favoriteText"
    );

const favoritesList =
    document.getElementById(
        "favoritesList"
    );



/* =========================================
   CURRENT RECIPE
========================================= */

let currentRecipe = null;



/* =========================================
   SEARCH BUTTON
========================================= */

searchBtn.addEventListener(
    "click",
    searchRecipe
);



/* =========================================
   ENTER KEY SEARCH
========================================= */

searchInput.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key === "Enter"
        ) {

            searchRecipe();

        }

    }
);



/* =========================================
   SEARCH RECIPE
========================================= */

async function searchRecipe() {

    const mealName =
        searchInput.value.trim();


    /* --------------------------------------
       Validate search
    -------------------------------------- */

    if (!mealName) {

        showError(
            "Please enter a meal name to search."
        );

        return;

    }


    /* --------------------------------------
       Loading
    -------------------------------------- */

    showLoader();

    hideError();


    try {

        const response =
            await fetch(
                `${API_URL}search.php?s=${encodeURIComponent(mealName)}`
            );


        /* ----------------------------------
           Check HTTP response
        ---------------------------------- */

        if (!response.ok) {

            throw new Error(
                "Network response failed."
            );

        }


        const data =
            await response.json();


        /* ----------------------------------
           No recipes found
        ---------------------------------- */

        if (
            !data.meals ||
            data.meals.length === 0
        ) {

            showError(
                `No recipes found for "${mealName}". Try another meal name.`
            );

            hideLoader();

            return;

        }


        /* ----------------------------------
           Get first matching recipe
        ---------------------------------- */

        const meal =
            data.meals[0];


        /* ----------------------------------
           Fetch complete recipe
        ---------------------------------- */

        await getRecipeDetails(
            meal.idMeal
        );


    } catch (error) {

        console.error(error);

        showError(
            "Unable to fetch the recipe. Please check your internet connection and try again."
        );

        hideLoader();

    }

}



/* =========================================
   GET FULL RECIPE DETAILS
========================================= */

async function getRecipeDetails(
    mealId
) {

    try {

        const response =
            await fetch(
                `${API_URL}lookup.php?i=${mealId}`
            );


        if (!response.ok) {

            throw new Error(
                "Could not fetch recipe details."
            );

        }


        const data =
            await response.json();


        if (
            !data.meals ||
            data.meals.length === 0
        ) {

            throw new Error(
                "Recipe details not found."
            );

        }


        currentRecipe =
            data.meals[0];


        displayRecipe(
            currentRecipe
        );


    } catch (error) {

        console.error(error);

        showError(
            "We found the meal, but couldn't load its full recipe."
        );

    }


    hideLoader();

}



/* =========================================
   RANDOM RECIPE
========================================= */

randomBtn.addEventListener(
    "click",
    getRandomRecipe
);


async function getRandomRecipe() {

    showLoader();

    hideError();


    try {

        const response =
            await fetch(
                `${API_URL}random.php`
            );


        if (!response.ok) {

            throw new Error(
                "Random recipe request failed."
            );

        }


        const data =
            await response.json();


        if (
            !data.meals ||
            data.meals.length === 0
        ) {

            throw new Error(
                "No random meal found."
            );

        }


        currentRecipe =
            data.meals[0];


        displayRecipe(
            currentRecipe
        );


    } catch (error) {

        console.error(error);

        showError(
            "Sorry, we couldn't get a random recipe right now."
        );

    }


    hideLoader();

}



/* =========================================
   DISPLAY RECIPE
========================================= */

function displayRecipe(
    meal
) {

    /* --------------------------------------
       Hide welcome screen
    -------------------------------------- */

    welcomeScreen.style.display =
        "none";


    /* --------------------------------------
       Show recipe container
    -------------------------------------- */

    recipeContainer.classList.add(
        "show"
    );


    /* --------------------------------------
       IMAGE
    -------------------------------------- */

    mealImage.src =
        meal.strMealThumb;

    mealImage.alt =
        meal.strMeal;


    /* --------------------------------------
       NAME
    -------------------------------------- */

    mealName.textContent =
        meal.strMeal;


    /* --------------------------------------
       CATEGORY
    -------------------------------------- */

    mealCategory.textContent =
        meal.strCategory ||
        "Not specified";


    /* --------------------------------------
       AREA
    -------------------------------------- */

    mealArea.textContent =
        meal.strArea ||
        "Not specified";


    /* --------------------------------------
       INGREDIENTS
    -------------------------------------- */

    displayIngredients(
        meal
    );


    /* --------------------------------------
       INSTRUCTIONS
    -------------------------------------- */

    instructions.textContent =
        meal.strInstructions ||
        "No cooking instructions available.";


    /* --------------------------------------
       YOUTUBE
    -------------------------------------- */

    if (
        meal.strYoutube
    ) {

        youtubeBtn.style.display =
            "inline-flex";

        youtubeBtn.href =
            meal.strYoutube;

    } else {

        youtubeBtn.style.display =
            "none";

    }


    /* --------------------------------------
       FAVORITE STATE
    -------------------------------------- */

    updateFavoriteButton();


    /* --------------------------------------
       Scroll to recipe
    -------------------------------------- */

    setTimeout(
        function() {

            recipeContainer.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        },
        100
    );

}



/* =========================================
   DISPLAY INGREDIENTS
========================================= */

function displayIngredients(
    meal
) {

    ingredientsList.innerHTML =
        "";


    /*
        TheMealDB provides up to 20
        ingredient + measurement fields.
    */

    for (
        let i = 1;
        i <= 20;
        i++
    ) {

        const ingredient =
            meal[
                `strIngredient${i}`
            ];


        const measure =
            meal[
                `strMeasure${i}`
            ];


        /*
            Ignore empty ingredient fields.
        */

        if (
            ingredient &&
            ingredient.trim() !== ""
        ) {

            const li =
                document.createElement(
                    "li"
                );


            const ingredientName =
                ingredient.trim();


            const measurement =
                measure
                    ? measure.trim()
                    : "";


            li.textContent =

                measurement

                    ? `${ingredientName} — ${measurement}`

                    : ingredientName;


            ingredientsList.appendChild(
                li
            );

        }

    }

}



/* =========================================
   COPY INGREDIENTS
========================================= */

copyIngredientsBtn.addEventListener(
    "click",
    copyIngredients
);


async function copyIngredients() {

    if (
        !currentRecipe
    ) {

        return;

    }


    let ingredientText =
        `Ingredients for ${currentRecipe.strMeal}\n\n`;


    for (
        let i = 1;
        i <= 20;
        i++
    ) {

        const ingredient =
            currentRecipe[
                `strIngredient${i}`
            ];


        const measure =
            currentRecipe[
                `strMeasure${i}`
            ];


        if (
            ingredient &&
            ingredient.trim() !== ""
        ) {

            ingredientText +=
                `• ${ingredient.trim()}`;

            if (
                measure &&
                measure.trim() !== ""
            ) {

                ingredientText +=
                    ` — ${measure.trim()}`;

            }

            ingredientText +=
                "\n";

        }

    }


    try {

        await navigator.clipboard.writeText(
            ingredientText
        );


        showCopyMessage();


    } catch (error) {

        console.error(error);

        showError(
            "Could not copy ingredients."
        );

    }

}



/* =========================================
   COPY SUCCESS MESSAGE
========================================= */

function showCopyMessage() {

    copyMessage.classList.add(
        "show"
    );


    setTimeout(
        function() {

            copyMessage.classList.remove(
                "show"
            );

        },
        2000
    );

}



/* =========================================
   FAVORITES
========================================= */

favoriteBtn.addEventListener(
    "click",
    toggleFavorite
);


function getFavorites() {

    return JSON.parse(
        localStorage.getItem(
            "recipeFavorites"
        )
    ) || [];

}


function saveFavorites(
    favorites
) {

    localStorage.setItem(
        "recipeFavorites",
        JSON.stringify(favorites)
    );

}



/* =========================================
   TOGGLE FAVORITE
========================================= */

function toggleFavorite() {

    if (
        !currentRecipe
    ) {

        return;

    }


    let favorites =
        getFavorites();


    const alreadyFavorite =
        favorites.some(
            function(meal) {

                return (
                    meal.idMeal ===
                    currentRecipe.idMeal
                );

            }
        );


    if (
        alreadyFavorite
    ) {

        favorites =
            favorites.filter(
                function(meal) {

                    return (
                        meal.idMeal !==
                        currentRecipe.idMeal
                    );

                }
            );


        favoriteBtn.textContent =
            "♡";

        favoriteBtn.classList.remove(
            "active"
        );

        favoriteText.textContent =
            "Add to Favorites";


    } else {

        /*
            Save only the information
            needed for the favorites card.
        */

        favorites.push({

            idMeal:
                currentRecipe.idMeal,

            strMeal:
                currentRecipe.strMeal,

            strMealThumb:
                currentRecipe.strMealThumb

        });


        favoriteBtn.textContent =
            "♥";

        favoriteBtn.classList.add(
            "active"
        );

        favoriteText.textContent =
            "Saved to Favorites";

    }


    saveFavorites(
        favorites
    );


    displayFavorites();

}



/* =========================================
   UPDATE FAVORITE BUTTON
========================================= */

function updateFavoriteButton() {

    if (
        !currentRecipe
    ) {

        return;

    }


    const favorites =
        getFavorites();


    const isFavorite =
        favorites.some(
            function(meal) {

                return (
                    meal.idMeal ===
                    currentRecipe.idMeal
                );

            }
        );


    if (
        isFavorite
    ) {

        favoriteBtn.textContent =
            "♥";

        favoriteBtn.classList.add(
            "active"
        );

        favoriteText.textContent =
            "Saved to Favorites";

    } else {

        favoriteBtn.textContent =
            "♡";

        favoriteBtn.classList.remove(
            "active"
        );

        favoriteText.textContent =
            "Add to Favorites";

    }

}



/* =========================================
   DISPLAY FAVORITES
========================================= */

function displayFavorites() {

    const favorites =
        getFavorites();


    favoritesList.innerHTML =
        "";


    if (
        favorites.length === 0
    ) {

        favoritesList.innerHTML =
            "<p>No favorite recipes saved yet.</p>";

        return;

    }


    favorites.forEach(
        function(meal) {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "favorite-card";


            card.innerHTML = `

                <img
                    src="${meal.strMealThumb}"
                    alt="${meal.strMeal}"
                >

                <h3>
                    ${meal.strMeal}
                </h3>

            `;


            card.addEventListener(
                "click",
                function() {

                    getRecipeDetails(
                        meal.idMeal
                    );

                    showLoader();

                }
            );


            favoritesList.appendChild(
                card
            );

        }
    );

}



/* =========================================
   LOADING FUNCTIONS
========================================= */

function showLoader() {

    loader.classList.add(
        "show"
    );


    recipeContainer.classList.remove(
        "show"
    );

}


function hideLoader() {

    loader.classList.remove(
        "show"
    );

}



/* =========================================
   ERROR FUNCTIONS
========================================= */

function showError(
    message
) {

    statusMessage.textContent =
        "⚠️ " + message;

    statusMessage.classList.add(
        "show"
    );

}


function hideError() {

    statusMessage.classList.remove(
        "show"
    );

    statusMessage.textContent =
        "";

}



/* =========================================
   INITIAL LOAD
========================================= */

displayFavorites();