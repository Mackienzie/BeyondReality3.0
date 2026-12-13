
document.addEventListener("DOMContentLoaded", () => {

    const container = document.getElementById("avatar-creator");

    if (!container) return;

    const STORAGE_KEY = "shadowdb-custom-hunter";

    const ranks = ["E", "D", "C", "B", "A", "S"];

    const classes = [
        "Fighter",
        "Assassin",
        "Mage",
        "Tank",
        "Ranger",
        "Healer"
    ];

    const elements = [
        "Dark",
        "Light",
        "Fire",
        "Water",
        "Wind"
    ];

    const elementColors = {
        Dark: "#9564ff",
        Light: "#f4d675",
        Fire: "#ff5733",
        Water: "#479cff",
        Wind: "#48d9a0"
    };

    const rankMultipliers = {
        E: 1,
        D: 1.5,
        C: 2,
        B: 3,
        A: 4,
        S: 6
    };

    const rankPoints = {
        E: 50,
        D: 100,
        C: 150,
        B: 250,
        A: 350,
        S: 500
    };

    const statNames = [
        "strength",
        "agility",
        "intelligence",
        "vitality",
        "perception"
    ];

    function defaultHunter() {
        return {
            name: "New Hunter",
            rank: "E",
            hunterClass: "Assassin",
            element: "Dark",

            hairColor: "#171717",
            eyeColor: "#9564ff",
            skinColor: "#e8bc9c",
            auraColor: "#9564ff",
            outfitColor: "#111827",

            strength: 10,
            agility: 10,
            intelligence: 10,
            vitality: 10,
            perception: 10
        };
    }

    let hunter = defaultHunter();

    function escapeHTML(value) {
        return String(value).replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );
    }

    function loadHunter() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved) {
                hunter = {
                    ...defaultHunter(),
                    ...JSON.parse(saved)
                };
            }
        } catch (error) {
            console.error("Unable to load hunter:", error);
        }
    }

    function saveHunter() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(hunter)
            );

            showMessage("Hunter successfully saved!");

        } catch (error) {
            showMessage("Unable to save hunter.");
        }
    }

    function calculatePower() {

        const basePower =
            hunter.strength * 3 +
            hunter.agility * 2.5 +
            hunter.intelligence * 2.5 +
            hunter.vitality * 2 +
            hunter.perception * 1.5;

        return Math.round(
            basePower * rankMultipliers[hunter.rank]
        );
    }

    function usedPoints() {
        return statNames.reduce(
            (total, stat) => total + hunter[stat],
            0
        );
    }

    function remainingPoints() {
        return rankPoints[hunter.rank] - usedPoints();
    }

    function showMessage(message) {
        const status = document.getElementById("avatar-status");

        if (status) {
            status.textContent = message;
        }
    }

    function createOptions(options, selected) {

        return options.map(option => `
            <option value="${option}"
                ${option === selected ? "selected" : ""}>
                ${option}
            </option>
        `).join("");
    }

    function createStatControls() {

        return statNames.map(stat => `
            <div style="margin-bottom:18px;">

                <label for="${stat}">
                    ${stat.charAt(0).toUpperCase() + stat.slice(1)}
                </label>

                <strong id="${stat}-value"
                        style="float:right;color:#479cff;">
                    ${hunter[stat]}
                </strong>

                <input
                    type="range"
                    id="${stat}"
                    data-stat="${stat}"
                    min="0"
                    max="${rankPoints[hunter.rank]}"
                    value="${hunter[stat]}"
                    style="width:100%;accent-color:#9564ff;"
                >

            </div>
        `).join("");
    }

    function createAvatar() {

        return `
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 400 500"
                width="100%"
                role="img"
                aria-label="Custom hunter avatar"
            >

                <defs>

                    <radialGradient id="avatar-background">
                        <stop offset="0%"
                              stop-color="${hunter.auraColor}"
                              stop-opacity="0.4"/>

                        <stop offset="100%"
                              stop-color="#070b14"/>
                    </radialGradient>

                    <filter id="avatar-glow">
                        <feGaussianBlur stdDeviation="9"/>
                    </filter>

                </defs>

                <rect
                    width="400"
                    height="500"
                    rx="15"
                    fill="url(#avatar-background)"
                />

                <!-- Magical aura -->

                <ellipse
                    cx="200"
                    cy="260"
                    rx="145"
                    ry="200"
                    fill="none"
                    stroke="${hunter.auraColor}"
                    stroke-width="12"
                    filter="url(#avatar-glow)"
                />

                <ellipse
                    cx="200"
                    cy="260"
                    rx="145"
                    ry="200"
                    fill="none"
                    stroke="${hunter.auraColor}"
                    stroke-width="2"
                    opacity="0.8"
                />

                <!-- Magic circles -->

                <circle
                    cx="200"
                    cy="250"
                    r="165"
                    fill="none"
                    stroke="${hunter.auraColor}"
                    stroke-width="2"
                    stroke-dasharray="10 15"
                    opacity="0.5"
                />

                <!-- Legs -->

                <path
                    d="M155 340 L195 340 L190 450 L145 450 Z"
                    fill="${hunter.outfitColor}"
                />

                <path
                    d="M205 340 L245 340 L255 450 L210 450 Z"
                    fill="${hunter.outfitColor}"
                />

                <!-- Boots -->

                <rect
                    x="140" y="440"
                    width="52" height="30"
                    rx="5"
                    fill="#080b12"
                />

                <rect
                    x="208" y="440"
                    width="52" height="30"
                    rx="5"
                    fill="#080b12"
                />

                <!-- Body -->

                <path
                    d="M145 205
                       L255 205
                       L275 345
                       L125 345 Z"
                    fill="${hunter.outfitColor}"
                    stroke="${hunter.auraColor}"
                    stroke-width="2"
                />

                <!-- Arms -->

                <path
                    d="M145 210
                       L110 220
                       L75 335
                       L105 350
                       L155 250 Z"
                    fill="${hunter.outfitColor}"
                />

                <path
                    d="M255 210
                       L290 220
                       L325 335
                       L295 350
                       L245 250 Z"
                    fill="${hunter.outfitColor}"
                />

                <!-- Hands -->

                <circle
                    cx="90"
                    cy="345"
                    r="17"
                    fill="${hunter.skinColor}"
                />

                <circle
                    cx="310"
                    cy="345"
                    r="17"
                    fill="${hunter.skinColor}"
                />

                <!-- Neck -->

                <rect
                    x="183"
                    y="170"
                    width="34"
                    height="50"
                    fill="${hunter.skinColor}"
                />

                <!-- Face -->

                <path
                    d="M140 105
                       Q200 55 260 105
                       L250 165
                       Q240 200 200 210
                       Q160 200 150 165 Z"
                    fill="${hunter.skinColor}"
                />

                <!-- Hair -->

                <path
                    d="M135 135
                       L125 90
                       L145 100
                       L155 55
                       L180 80
                       L205 40
                       L225 75
                       L255 55
                       L250 90
                       L280 85
                       L260 140
                       L235 110
                       L215 140
                       L195 105
                       L175 135
                       L155 110 Z"
                    fill="${hunter.hairColor}"
                />

                <!-- Eyes -->

                <path
                    d="M155 145 L185 140 L180 153 L158 153 Z"
                    fill="#ffffff"
                />

                <path
                    d="M215 140 L245 145 L242 153 L220 153 Z"
                    fill="#ffffff"
                />

                <circle
                    cx="173"
                    cy="147"
                    r="6"
                    fill="${hunter.eyeColor}"
                />

                <circle
                    cx="227"
                    cy="147"
                    r="6"
                    fill="${hunter.eyeColor}"
                />

                <!-- Glowing eyes -->

                <circle
                    cx="173"
                    cy="147"
                    r="8"
                    fill="${hunter.eyeColor}"
                    filter="url(#avatar-glow)"
                />

                <circle
                    cx="227"
                    cy="147"
                    r="8"
                    fill="${hunter.eyeColor}"
                    filter="url(#avatar-glow)"
                />

                <!-- Nose and mouth -->

                <path
                    d="M200 150 L195 170 L204 170"
                    fill="none"
                    stroke="#805f50"
                    stroke-width="2"
                />

                <path
                    d="M185 183 Q200 188 215 183"
                    fill="none"
                    stroke="#805f50"
                    stroke-width="2"
                />

                <!-- Outfit details -->

                <path
                    d="M165 205 L200 260 L235 205"
                    fill="none"
                    stroke="${hunter.auraColor}"
                    stroke-width="3"
                />

                <path
                    d="M200 260 L200 340"
                    stroke="${hunter.auraColor}"
                    stroke-width="2"
                />

                <!-- Hunter emblem -->

                <path
                    d="M200 265 L218 285 L200 305 L182 285 Z"
                    fill="${hunter.auraColor}"
                />

                <!-- Rank -->

                <text
                    x="25"
                    y="45"
                    fill="${hunter.auraColor}"
                    font-size="26"
                    font-family="Arial"
                    font-weight="bold"
                >
                    ${hunter.rank}-RANK
                </text>

            </svg>
        `;
    }

    function updatePreview() {

        document.getElementById("avatar-preview").innerHTML =
            createAvatar();

        document.getElementById("hunter-display-name").textContent =
            hunter.name || "Unnamed Hunter";

        document.getElementById("hunter-display-rank").textContent =
            hunter.rank + "-Rank Hunter";

        document.getElementById("hunter-display-class").textContent =
            hunter.hunterClass;

        document.getElementById("hunter-display-element").textContent =
            hunter.element;

        document.getElementById("combat-power").textContent =
            calculatePower().toLocaleString();

        document.getElementById("remaining-points").textContent =
            remainingPoints();

        statNames.forEach(stat => {

            const value = document.getElementById(stat + "-value");

            if (value) {
                value.textContent = hunter[stat];
            }

        });
    }

    function randomColor() {

        return "#" + Math.floor(
            Math.random() * 16777216
        ).toString(16).padStart(6, "0");
    }

    function randomItem(array) {

        return array[
            Math.floor(Math.random() * array.length)
        ];
    }

    function randomizeHunter() {

        const names = [
            "Shadow Phantom",
            "Crimson Monarch",
            "Silent Reaper",
            "Azure Knight",
            "Eternal Shadow",
            "Nightblade",
            "Celestial Hunter",
            "Void Assassin",
            "Storm Monarch",
            "Phantom Sovereign"
        ];

        hunter.name = randomItem(names);
        hunter.rank = randomItem(ranks);
        hunter.hunterClass = randomItem(classes);
        hunter.element = randomItem(elements);

        hunter.hairColor = randomColor();
        hunter.eyeColor = randomColor();
        hunter.outfitColor = randomColor();

        hunter.skinColor = randomItem([
            "#f5d5bd",
            "#e8bc9c",
            "#c99570",
            "#a86d48",
            "#754b35",
            "#4d3026"
        ]);

        hunter.auraColor = elementColors[hunter.element];

        statNames.forEach(stat => {
            hunter[stat] = 0;
        });

        let points = rankPoints[hunter.rank];

        while (points > 0) {

            const stat = randomItem(statNames);

            hunter[stat]++;

            points--;
        }

        renderCreator();

        showMessage("Random hunter generated!");
    }

    function resetHunter() {

        if (!confirm("Reset your hunter?")) return;

        hunter = defaultHunter();

        renderCreator();

        showMessage("Hunter reset.");
    }

    function exportHunter() {

        const profile = {
            ...hunter,
            combatPower: calculatePower(),
            remainingPoints: remainingPoints(),
            createdWith: "ShadowDB Hunter Creator"
        };

        const blob = new Blob(
            [JSON.stringify(profile, null, 4)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "my-hunter-profile.json";

        link.click();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        showMessage("Hunter profile exported!");
    }

    function renderCreator() {

        container.innerHTML = `

            <div class="grid"
                 style="grid-template-columns:
                 repeat(auto-fit,minmax(280px,1fr));">

                <!-- Avatar Preview -->

                <div class="panel">

                    <p class="eyebrow">Hunter Profile</p>

                    <div id="avatar-preview"></div>

                    <h2 id="hunter-display-name"
                        style="text-align:center;">
                    </h2>

                    <div style="text-align:center;">

                        <span class="tag"
                              id="hunter-display-rank">
                        </span>

                        <span class="tag"
                              id="hunter-display-class">
                        </span>

                        <span class="tag"
                              id="hunter-display-element">
                        </span>

                    </div>

                    <div class="stat"
                         style="margin-top:20px;">

                        <strong id="combat-power">0</strong>

                        <span>Total Combat Power</span>

                    </div>

                </div>

                <!-- Character Customization -->

                <div class="panel">

                    <h2>Hunter Customization</h2>

                    <label for="hunter-name">
                        Hunter Name
                    </label>

                    <input
                        id="hunter-name"
                        type="text"
                        maxlength="40"
                        value="${escapeHTML(hunter.name)}"
                        style="width:100%;margin-bottom:18px;"
                    >

                    <label for="hunter-rank">
                        Hunter Rank
                    </label>

                    <select
                        id="hunter-rank"
                        style="width:100%;margin-bottom:18px;"
                    >
                        ${createOptions(ranks, hunter.rank)}
                    </select>

                    <label for="hunter-class">
                        Combat Class
                    </label>

                    <select
                        id="hunter-class"
                        style="width:100%;margin-bottom:18px;"
                    >
                        ${createOptions(classes, hunter.hunterClass)}
                    </select>

                    <label for="hunter-element">
                        Elemental Affinity
                    </label>

                    <select
                        id="hunter-element"
                        style="width:100%;margin-bottom:18px;"
                    >
                        ${createOptions(elements, hunter.element)}
                    </select>

                    <h3>Appearance</h3>

                    ${[
                        ["Hair Color", "hairColor"],
                        ["Eye Color", "eyeColor"],
                        ["Skin Color", "skinColor"],
                        ["Aura Color", "auraColor"],
                        ["Outfit Color", "outfitColor"]
                    ].map(([label, key]) => `

                        <div style="
                            display:flex;
                            justify-content:space-between;
                            align-items:center;
                            margin-bottom:15px;
                        ">

                            <label for="${key}">
                                ${label}
                            </label>

                            <input
                                type="color"
                                id="${key}"
                                data-color="${key}"
                                value="${hunter[key]}"
                                style="width:65px;height:40px;"
                            >

                        </div>

                    `).join("")}

                </div>

                <!-- Statistics -->

                <div class="panel">

                    <h2>Hunter Statistics</h2>

                    <div class="stat"
                         style="margin-bottom:25px;">

                        <strong id="remaining-points">0</strong>

                        <span>Available Stat Points</span>

                    </div>

                    ${createStatControls()}

                    <p class="subtitle">
                        Higher hunter ranks unlock additional
                        stat points and combat power multipliers.
                    </p>

                </div>

            </div>

            <div class="panel">

                <h2>Character Management</h2>

                <div class="filters">

                    <button id="save-hunter">
                        Save Hunter
                    </button>

                    <button id="random-hunter">
                        Randomize Hunter
                    </button>

                    <button id="export-hunter">
                        Export Profile
                    </button>

                    <button id="reset-hunter">
                        Reset Hunter
                    </button>

                </div>

                <p id="avatar-status"
                   role="status"
                   style="color:#48d9a0;">
                </p>

                <p class="subtitle">
                    This character creator uses original,
                    fan-made statistics and is not an official
                    Solo Leveling: ARISE calculator.
                </p>

            </div>

        `;

        attachEvents();

        updatePreview();
    }

    function attachEvents() {

        document.getElementById("hunter-name")
            .addEventListener("input", event => {

                hunter.name = event.target.value;

                updatePreview();
            });

        document.getElementById("hunter-rank")
            .addEventListener("change", event => {

                hunter.rank = event.target.value;

                const limit = rankPoints[hunter.rank];

                if (usedPoints() > limit) {

                    const ratio = limit / usedPoints();

                    statNames.forEach(stat => {

                        hunter[stat] = Math.floor(
                            hunter[stat] * ratio
                        );

                    });
                }

                renderCreator();
            });

        document.getElementById("hunter-class")
            .addEventListener("change", event => {

                hunter.hunterClass = event.target.value;

                updatePreview();
            });

        document.getElementById("hunter-element")
            .addEventListener("change", event => {

                hunter.element = event.target.value;

                hunter.auraColor =
                    elementColors[hunter.element];

                document.getElementById("auraColor").value =
                    hunter.auraColor;

                updatePreview();
            });

        container.querySelectorAll("[data-color]")
            .forEach(input => {

                input.addEventListener("input", event => {

                    const key = event.target.dataset.color;

                    hunter[key] = event.target.value;

                    updatePreview();
                });
            });

        container.querySelectorAll("[data-stat]")
            .forEach(input => {

                input.addEventListener("input", event => {

                    const stat = event.target.dataset.stat;

                    const requested = Number(event.target.value);

                    const maximum =
                        hunter[stat] + remainingPoints();

                    hunter[stat] = Math.max(
                        0,
                        Math.min(requested, maximum)
                    );

                    event.target.value = hunter[stat];

                    updatePreview();
                });
            });

        document.getElementById("save-hunter")
            .addEventListener("click", saveHunter);

        document.getElementById("random-hunter")
            .addEventListener("click", randomizeHunter);

        document.getElementById("export-hunter")
            .addEventListener("click", exportHunter);

        document.getElementById("reset-hunter")
            .addEventListener("click", resetHunter);
    }

    loadHunter();

    renderCreator();

});
