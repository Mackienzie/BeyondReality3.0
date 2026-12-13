
document.addEventListener("DOMContentLoaded", async () => {
    const board = document.getElementById("tier-maker");

    if (!board) return;

    const tiers = ["S", "A", "B", "C", "D", "Unranked"];
    const storageKey = "shadowdb-tier-list";

    let hunters = [];
    let rankings = {};

    try {
        hunters = await loadData("hunters.json");

        rankings = JSON.parse(
            localStorage.getItem(storageKey) || "{}"
        ) || {};
    } catch (error) {
        board.textContent = "Unable to load tier list data.";
        return;
    }

    function save() {
        localStorage.setItem(
            storageKey,
            JSON.stringify(rankings)
        );
    }

    function moveHunter(id, tier) {
        if (!hunters.some(hunter => hunter.id === id)) return;
        if (!tiers.includes(tier)) return;

        rankings[id] = tier;

        save();
        render();
    }

    function createCharacter(hunter) {
        const current = rankings[hunter.id] || "Unranked";

        return `
            <div class="tier-character"
                 draggable="true"
                 data-id="${hunter.id}">

                <strong>${hunter.name}</strong>

                <select aria-label="Rank ${hunter.name}">
                    ${tiers.map(tier => `
                        <option value="${tier}"
                            ${current === tier ? "selected" : ""}>
                            ${tier}
                        </option>
                    `).join("")}
                </select>
            </div>
        `;
    }

    function render() {
        board.innerHTML = tiers.map(tier => `
            <div class="tier-row">
                <div class="tier-label tier-${tier}"
                     style="${tier === "Unranked"
                         ? "background:#a5b4cb;font-size:.8rem"
                         : ""}">
                    ${tier}
                </div>

                <div class="tier-drop" data-tier="${tier}">
                    ${hunters.filter(hunter =>
                        (rankings[hunter.id] || "Unranked") === tier
                    ).map(createCharacter).join("")}
                </div>
            </div>
        `).join("");

        board.querySelectorAll(".tier-character")
            .forEach(card => {
                card.addEventListener("dragstart", event => {
                    event.dataTransfer.setData(
                        "text/plain",
                        card.dataset.id
                    );
                });

                card.querySelector("select")
                    .addEventListener("change", event => {
                        moveHunter(
                            card.dataset.id,
                            event.target.value
                        );
                    });
            });

        board.querySelectorAll(".tier-drop")
            .forEach(zone => {
                zone.addEventListener("dragover", event => {
                    event.preventDefault();
                    zone.classList.add("drag-over");
                });

                zone.addEventListener("dragleave", () => {
                    zone.classList.remove("drag-over");
                });

                zone.addEventListener("drop", event => {
                    event.preventDefault();

                    moveHunter(
                        event.dataTransfer.getData("text/plain"),
                        zone.dataset.tier
                    );
                });
            });
    }

    document.getElementById("reset-tiers")
        .addEventListener("click", () => {
            if (!confirm("Reset all your rankings?")) return;

            rankings = {};
            save();
            render();
        });

    document.getElementById("suggested-tiers")
        .addEventListener("click", () => {
            hunters.forEach(hunter => {
                rankings[hunter.id] = hunter.tier;
            });

            save();
            render();
        });

    document.getElementById("export-tiers")
        .addEventListener("click", () => {
            const report = tiers.map(tier =>
                tier + " Tier: " +
                hunters.filter(hunter =>
                    (rankings[hunter.id] || "Unranked") === tier
                ).map(hunter => hunter.name).join(", ")
            ).join("\n");

            const blob = new Blob(
                [report],
                { type: "text/plain" }
            );

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "my-shadowdb-tier-list.txt";
            link.click();

            URL.revokeObjectURL(url);
        });

    render();
});
