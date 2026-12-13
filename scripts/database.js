const ROOT = new URL("../", document.currentScript.src);

function siteURL(path) {
    return new URL(path, ROOT).href;
}

async function loadData(filename) {
    const response = await fetch(
        siteURL("data/" + filename)
    );

    if (!response.ok) {
        throw new Error("Unable to load " + filename);
    }

    return response.json();
}

/* ========================================
   NAVIGATION
======================================== */

function buildNavigation() {
    const header = document.getElementById("site-header");

    if (!header) return;

    const links = [
        ["Home", "scratch.html"],
        ["Hunters", "html/hunters.html"],
        ["Tier List", "html/tier-list.html"],
        ["Tier Maker", "html/tier-list-maker.html"],
        ["Team Builder", "html/team-builder.html"],
        ["Hunter Creator", "html/avatar.html"],
        ["Weapons", "html/weapons.html"],
        ["Artifacts", "html/artifacts.html"],
        ["Shadows", "html/shadows.html"],
        ["Analytics", "html/analytics.html"],
        ["Portfolio", "index.html"],
        ["Résumé", "resume.html"]
    ];

    header.className = "site-header";

    header.innerHTML = `
        <nav class="navbar">
            <a class="brand"
               href="${siteURL("scratch.html")}">
                SHADOW<span>DB</span>
            </a>

            <div class="nav-links">
                ${links.map(([label, path]) => `
                    <a href="${siteURL(path)}">
                        ${label}
                    </a>
                `).join("")}
            </div>
        </nav>
    `;
}

/* ========================================
   FOOTER
======================================== */

function buildFooter() {
    const footer = document.getElementById("site-footer");

    if (!footer) return;

    footer.className = "site-footer";

    footer.innerHTML = `
        <p>ShadowDB | Solo Leveling Fan Database</p>

        <p>Unofficial educational web development project.</p>

        <p>
            Not affiliated with the original creators
            or game publishers.
        </p>

        <a href="${siteURL("index.html")}">
            Professional Portfolio
        </a>
    `;
}

/* ========================================
   IMAGE SYSTEM
======================================== */

function initials(name) {
    return name
        .split(" ")
        .map(word => word[0])
        .slice(0, 2)
        .join("");
}

function imageFilename(record) {
    if (record.image) {
        return record.image.split("/").pop();
    }

    if (record.id) {
        return record.id + ".jpg";
    }

    return record.name
        .toLowerCase()
        .replace(/['’]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") + ".jpg";
}

function characterArt(record, folder = "hunters") {
    const filename = imageFilename(record);

    const imageURL = siteURL(
        "images/" + folder + "/" + filename
    );

    return `
        <div class="character-art">

            <span class="character-initials"
                  style="position: absolute;">
                ${initials(record.name)}
            </span>

            <img
                src="${imageURL}"
                alt="${record.name}"
                loading="lazy"
                style="
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    position: relative;
                    z-index: 1;
                "
                onerror="this.style.display='none'; console.warn('Image not found:', this.src);"
            >

        </div>
    `;
}

/* ========================================
   IMAGE COMPATIBILITY
======================================== */

function attachImages(container) {
    container.querySelectorAll("[data-image]")
        .forEach(card => {

            const art = card.querySelector(".character-art");

            if (!art || art.querySelector("img")) return;

            const image = new Image();

            image.alt = card.dataset.name || "Hunter";
            image.loading = "eager";

            image.style.width = "100%";
            image.style.height = "100%";
            image.style.objectFit = "cover";

            image.onload = () => {
                art.replaceChildren(image);
            };

            image.onerror = () => {
                console.warn("Image not found:", image.src);
            };

            image.src = siteURL(
                "images/hunters/" +
                card.dataset.image.split("/").pop()
            );
        });
}

/* ========================================
   HUNTER CARDS
======================================== */

function hunterCard(hunter) {
    const url = siteURL(
        "html/hunter-profile.html?id=" +
        encodeURIComponent(hunter.id)
    );

    return `
        <a class="card"
           href="${url}"
           data-image="${imageFilename(hunter)}"
           data-name="${hunter.name}">

            ${characterArt(hunter, "hunters")}

            <div class="card-body">

                <h3>${hunter.name}</h3>

                <span class="tag rank-${hunter.rank}">
                    ${hunter.rank}
                </span>

                <span class="tag element-${hunter.element}">
                    ${hunter.element}
                </span>

                <span class="tag">
                    ${hunter.role}
                </span>

                <p>${hunter.description}</p>

            </div>

        </a>
    `;
}

/* ========================================
   HUNTER DATABASE
======================================== */

async function initializeHunters() {
    const grid = document.getElementById("hunter-grid");

    if (!grid) return;

    const hunters = await loadData("hunters.json");

    const search = document.getElementById("search");
    const element = document.getElementById("element");
    const rank = document.getElementById("rank");
    const role = document.getElementById("role");
    const count = document.getElementById("result-count");

    function render() {

        const query = (search?.value || "")
            .toLowerCase()
            .trim();

        const results = hunters.filter(hunter => {
            return (
                hunter.name.toLowerCase().includes(query) &&

                (!element?.value ||
                    hunter.element === element.value) &&

                (!rank?.value ||
                    hunter.rank === rank.value) &&

                (!role?.value ||
                    hunter.role === role.value)
            );
        });

        if (count) {
            count.textContent =
                `${results.length} characters found`;
        }

        grid.innerHTML = results.length
            ? results.map(hunterCard).join("")
            : `
                <div class="empty-state">
                    No characters match your filters.
                </div>
            `;
    }

    [search, element, rank, role].forEach(control => {
        if (control) {
            control.addEventListener("input", render);
        }
    });

    render();
}

/* ========================================
   HUNTER PROFILES
======================================== */

async function initializeProfile() {
    const profile = document.getElementById("hunter-profile");

    if (!profile) return;

    const id = new URLSearchParams(
        window.location.search
    ).get("id");

    const hunters = await loadData("hunters.json");

    const hunter = hunters.find(item => item.id === id);

    if (!hunter) {
        profile.textContent = "Character not found.";
        return;
    }

    document.title = hunter.name + " | ShadowDB";

    profile.innerHTML = `
        <div class="grid">

            <div class="card">

                ${characterArt(hunter, "hunters")}

            </div>

            <div class="panel">

                <span class="eyebrow">
                    Hunter Profile
                </span>

                <h1>${hunter.name}</h1>

                <p>${hunter.description}</p>

                <div class="stat-grid">

                    <div class="stat">
                        <strong>${hunter.rank}</strong>
                        <span>Rarity</span>
                    </div>

                    <div class="stat">
                        <strong>${hunter.element}</strong>
                        <span>Element</span>
                    </div>

                    <div class="stat">
                        <strong>${hunter.role}</strong>
                        <span>Role</span>
                    </div>

                    <div class="stat">
                        <strong>${hunter.tier}</strong>
                        <span>Fan Tier</span>
                    </div>

                </div>

                <h2>Abilities</h2>

                <ul>
                    ${(hunter.abilities || []).map(ability => `
                        <li>${ability}</li>
                    `).join("")}
                </ul>

            </div>

        </div>
    `;
}

/* ========================================
   WEAPONS, ARTIFACTS, AND SHADOWS
======================================== */

async function initializeCatalog() {
    const catalog = document.getElementById("catalog");

    if (!catalog) return;

    const filename = catalog.dataset.file;

    const records = await loadData(filename);

    const folder = filename.replace(".json", "");

    function render(query = "") {

        const results = records.filter(record =>
            Object.values(record)
                .join(" ")
                .toLowerCase()
                .includes(query.toLowerCase())
        );

        catalog.innerHTML = results.map(record => `

            <article class="card">

                ${characterArt(record, folder)}

                <div class="card-body">

                    <h3>${record.name}</h3>

                    ${Object.entries(record)
                        .filter(([key]) =>
                            ![
                                "id",
                                "name",
                                "description",
                                "image"
                            ].includes(key)
                        )
                        .map(([key, value]) => `
                            <span class="tag">
                                ${key}: ${value}
                            </span>
                        `).join("")}

                    <p>${record.description || ""}</p>

                </div>

            </article>

        `).join("") || `
            <p>No results found.</p>
        `;
    }

    const search = document.getElementById("catalog-search");

    if (search) {
        search.addEventListener("input", () => {
            render(search.value);
        });
    }

    render();
}

/* ========================================
   CHARACTER TIER LIST
======================================== */

async function initializeTierList() {
    const board = document.getElementById("static-tier-list");

    if (!board) return;

    const hunters = await loadData("hunters.json");

    board.innerHTML = ["S", "A", "B", "C", "D"]
        .map(tier => `

            <div class="tier-row">

                <div class="tier-label tier-${tier}">
                    ${tier}
                </div>

                <div class="tier-drop">

                    ${hunters.filter(hunter =>
                        hunter.tier === tier
                    ).map(hunter => `

                        <a class="tier-character"
                           href="${siteURL(
                               "html/hunter-profile.html?id=" +
                               encodeURIComponent(hunter.id)
                           )}">

                            <img
                                src="${siteURL(
                                    "images/hunters/" +
                                    imageFilename(hunter)
                                )}"
                                alt="${hunter.name}"
                                style="
                                    width: 85px;
                                    height: 100px;
                                    object-fit: cover;
                                    border-radius: 6px;
                                    display: block;
                                    margin: 0 auto 8px;
                                "
                                onerror="this.style.display='none';"
                            >

                            <span>${hunter.name}</span>

                        </a>

                    `).join("")}

                </div>

            </div>

        `).join("");
}

/* ========================================
   WEBSITE INITIALIZATION
======================================== */

document.addEventListener("DOMContentLoaded", async () => {

    buildNavigation();
    buildFooter();

    try {

        await Promise.all([
            initializeHunters(),
            initializeProfile(),
            initializeCatalog(),
            initializeTierList()
        ]);

    } catch (error) {

        console.error(error);

        const main = document.querySelector("main");

        if (main) {

            const notice = document.createElement("p");

            notice.className = "notice";

            notice.textContent =
                "Database loading failed. Open this website " +
                "using Live Server or GitHub Pages.";

            main.prepend(notice);
        }
    }
});