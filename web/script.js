const currentDisplay = document.querySelector(".current");
const previousDisplay = document.querySelector(".previous");
const buttons = document.querySelectorAll(".buttons button");

const historyList = document.querySelector("#history-list");
const clearHistoryButton = document.querySelector("#clear-history");

const menuButton = document.querySelector("#menu-button");
const sidebar = document.querySelector("#sidebar");
const menuOverlay = document.querySelector("#menu-overlay");

const themesButton = document.querySelector("#themes-button");
const themesPanel = document.querySelector("#themes-panel");
const themeOptions = document.querySelectorAll(".theme-option");

let currentNumber = "0";
let previousNumber = "";
let operation = null;
let shouldReset = false;

let history = [];

try {
    history = JSON.parse(localStorage.getItem("quickcalc-history")) || [];
} catch {
    history = [];
}

function updateDisplay() {
    currentDisplay.textContent = currentNumber;
    previousDisplay.textContent = previousNumber;
}

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-history">Пока пусто</p>';
        return;
    }

    history.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-item";

        const expression = document.createElement("span");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const result = document.createElement("span");
        result.className = "history-result";
        result.textContent = item.result;

        row.append(expression, result);
        historyList.appendChild(row);
    });
}

function saveHistory(expression, result) {
    history.unshift({ expression, result });
    history = history.slice(0, 20);

    localStorage.setItem("quickcalc-history", JSON.stringify(history));
    renderHistory();
}

function calculate() {
    const a = Number(previousNumber);
    const b = Number(currentNumber);

    let result;
    const expression = `${previousNumber} ${operation} ${currentNumber}`;

    if (operation === "+") result = a + b;
    if (operation === "−") result = a - b;
    if (operation === "×") result = a * b;

    if (operation === "÷") {
        if (b === 0) {
            currentNumber = "Ошибка";
            previousNumber = "";
            operation = null;
            shouldReset = true;
            updateDisplay();
            return;
        }

        result = a / b;
    }

    if (!Number.isFinite(result)) {
        currentNumber = "Ошибка";
    } else {
        currentNumber = String(Number(result.toPrecision(12)));
        saveHistory(expression, currentNumber);
    }

    previousNumber = "";
    operation = null;
    shouldReset = true;
}

buttons.forEach(button => {
    button.addEventListener("click", () => {
        const value = button.textContent;

        if (value >= "0" && value <= "9") {
            if (currentNumber === "Ошибка") {
                currentNumber = "0";
            }

            if (shouldReset) {
                currentNumber = value;
                shouldReset = false;
            } else {
                currentNumber = currentNumber === "0"
                    ? value
                    : currentNumber + value;
            }
        }

        else if (value === ".") {
            if (shouldReset || currentNumber === "Ошибка") {
                currentNumber = "0";
                shouldReset = false;
            }

            if (!currentNumber.includes(".")) {
                currentNumber += ".";
            }
        }

        else if (value === "AC") {
            currentNumber = "0";
            previousNumber = "";
            operation = null;
            shouldReset = false;
        }

        else if (value === "±") {
            if (currentNumber !== "Ошибка") {
                currentNumber = String(Number(currentNumber) * -1);}
        }

        else if (value === "%") {
            if (currentNumber !== "Ошибка") {
                currentNumber = String(Number(currentNumber) / 100);
            }
        }

        else if (["+", "−", "×", "÷"].includes(value)) {
            if (currentNumber === "Ошибка") return;

            if (operation && !shouldReset) {
                calculate();
            }

            previousNumber = currentNumber;
            operation = value;
            shouldReset = true;
        }

        else if (value === "=") {
            if (operation && previousNumber !== "") {
                calculate();
            }
        }

        updateDisplay();
    });
});

clearHistoryButton.addEventListener("click", () => {
    history = [];
    localStorage.removeItem("quickcalc-history");
    renderHistory();
});

/* Меню */

function closeMenu() {
    sidebar.classList.remove("open");
    menuOverlay.classList.remove("show");
}

menuButton.addEventListener("click", () => {
    sidebar.classList.add("open");
    menuOverlay.classList.add("show");
});

menuOverlay.addEventListener("click", closeMenu);

/* Темы */

themesButton.addEventListener("click", () => {
    themesPanel.classList.toggle("show");
});

function setTheme(theme) {
    document.body.classList.remove("light", "amoled");

    if (theme === "light" || theme === "amoled") {
        document.body.classList.add(theme);
    }

    themeOptions.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.theme === theme
        );
    });

    localStorage.setItem("quickcalc-theme", theme);
}

themeOptions.forEach(button => {
    button.addEventListener("click", () => {
        setTheme(button.dataset.theme);
        themesPanel.classList.remove("show");
    });
});

/* Восстановление сохранённой темы */

const savedTheme = localStorage.getItem("quickcalc-theme") || "dark";

setTheme(savedTheme);

updateDisplay();
renderHistory();
/* КОНВЕРТЕР ДЛИНЫ */

const modesButton = document.querySelector("#modes-button");
const converterPanel = document.querySelector("#converter-panel");
const closeConverter = document.querySelector("#close-converter");

const lengthValue = document.querySelector("#length-value");
const lengthFrom = document.querySelector("#length-from");
const lengthTo = document.querySelector("#length-to");
const lengthResult = document.querySelector("#length-result");

const lengthUnits = {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    km: 1000,
    in: 0.0254,
    ft: 0.3048,
    yd: 0.9144,
    mi: 1609.344
};

function convertLength() {
    const value = Number(lengthValue.value);

    if (lengthValue.value.trim() === "" || !Number.isFinite(value)) {
        lengthResult.textContent = "—";
        return;
    }

    const meters = value * lengthUnits[lengthFrom.value];
    const result = meters / lengthUnits[lengthTo.value];

    lengthResult.textContent = Number(result.toPrecision(12)).toLocaleString("ru-RU");
}

modesButton.addEventListener("click", () => {
    closeMenu();
    converterPanel.classList.add("show");
});

closeConverter.addEventListener("click", () => {
    converterPanel.classList.remove("show");
});

lengthValue.addEventListener("input", convertLength);
lengthFrom.addEventListener("change", convertLength);
lengthTo.addEventListener("change", convertLength);

convertLength();
/* КОНВЕРТЕР МАССЫ */

const massPanel = document.querySelector("#mass-panel");
const massValue = document.querySelector("#mass-value");
const massFrom = document.querySelector("#mass-from");
const massTo = document.querySelector("#mass-to");
const massResult = document.querySelector("#mass-result");
const closeMass = document.querySelector("#close-mass");

const massUnits = {
    mg: 0.000001,
    g: 0.001,
    kg: 1,
    t: 1000,
    lb: 0.45359237
};

function convertMass() {
    const value = Number(massValue.value);

    if (massValue.value.trim() === "" || !Number.isFinite(value)) {
        massResult.textContent = "—";
        return;
    }

    const kilograms = value * massUnits[massFrom.value];
    const result = kilograms / massUnits[massTo.value];

    massResult.textContent = Number(result.toPrecision(12)).toLocaleString("ru-RU");
}

closeMass.addEventListener("click", () => {
    massPanel.classList.remove("show");
});

massValue.addEventListener("input", convertMass);
massFrom.addEventListener("change", convertMass);
massTo.addEventListener("change", convertMass);

convertMass();
const massButton = document.querySelector("#mass-button");

massButton.addEventListener("click", () => {
    closeMenu();

    converterPanel.classList.remove("show");
    massPanel.classList.add("show");
});
/* ОКНО О ПРИЛОЖЕНИИ */

const aboutButton = document.querySelector("#about-button");
const aboutPanel = document.querySelector("#about-panel");
const closeAbout = document.querySelector("#close-about");

aboutButton.addEventListener("click", () => {
    closeMenu();
    converterPanel.classList.remove("show");
    massPanel.classList.remove("show");
    aboutPanel.classList.add("show");
});

closeAbout.addEventListener("click", () => {
    aboutPanel.classList.remove("show");
});