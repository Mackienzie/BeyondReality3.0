
document.addEventListener("DOMContentLoaded", async () => {
    const builder = document.getElementById("team-builder");

    if (!builder) return;

    const storageKey = "shadowdb-team";

    let hunters = [];
    let team = ["", "", ""];

    try {
        hunters = await loadData("hunters.json");

        const saved = JSON.parse(
            localStorage.getItem(storageKey) || "null"
        );

        if (Array.isArray(saved) && saved.length === 3) {
            team = saved.map(id =>
                hunters.some(hunter => hunter.id === id)
                    ? id
                    : ""
            );
        }
    } catch (error) {
        builder.textContent = "Unable to load team data.";
        return;
    }

    function save() {
        localStorage.setItem(
            storageKey,
            JSON.stringify(team)
        );
    }

    function render() {
        builder.innerHTML = team.map((id, index) => {
            const hunter = hunters.find(item => item.id === id);

            return `
                <div class="team-slot">
                    <h3>Hunter ${index + 1}</h3>

                    <select data-slot="${index}"
                            aria-label="Hunter ${index + 1}">
                        <option value="">Select a hunter</option>

                        ${hunters.map(item => `
                            <option value="${item.id}"
                                ${item.id === id ? "selected" : ""}
                                ${team.includes(item.id) &&
                                    item.id !== id ? "disabled" : ""}>
                                ${item.name}
                            </option>
                        `).join("")}
                    </select>

                    ${hunter ? `
                        <h3>${hunter.name}</h3>
                        <span class="tag">${hunter.element}</span>
                        <span class="tag">${hunter.role}</span>
                        <span class="tag">${hunter.rank}</span>
                        <p>${hunter.description}</p>
                    ` : "<p>No hunter selected.</p>"}
                </div>
            `;
        }).join("");

        builder.querySelectorAll("select")
            .forEach(select => {
                select.addEventListener("change", () => {
                    team[Number(select.dataset.slot)] =
                        select.value;

                    save();
                    render();
                });
            });

        analyzeTeam();
    }

    function analyzeTeam() {
        const selected = team
            .map(id => hunters.find(hunter => hunter.id === id))
            .filter(Boolean);

        const roles = new Set(
            selected.map(hunter => hunter.role)
        );

        const elements = new Set(
            selected.map(hunter => hunter.element)
        );

        const hasDamage = selected.some(hunter =>
            ["Fighter", "Mage", "Assassin", "Ranger"]
                .includes(hunter.role)
        );

        const hasTank = roles.has("Tank");
        const hasHealer = roles.has("Healer");

        const score =
            (hasDamage ? 40 : 0) +
            (hasTank ? 30 : 0) +
            (hasHealer ? 30 : 0);

        const advice = [];

        if (!hasDamage) advice.push("Add a damage dealer.");
        if (!hasTank) advice.push("Add a defensive hunter.");
        if (!hasHealer) advice.push("Consider adding a healer.");

        document.getElementById("team-analysis").innerHTML = `
            <div class="stat-grid">
                <div class="stat">
                    <strong>${selected.length}/3</strong>
                    <span>Hunters</span>
                </div>

                <div class="stat">
                    <strong>${roles.size}</strong>
                    <span>Unique Roles</span>
                </div>

                <div class="stat">
                    <strong>${elements.size}</strong>
                    <span>Elements</span>
                </div>

                <div class="stat">
                    <strong>${score}%</strong>
                    <span>Role Balance</span>
                </div>
            </div>

            <h3>Team Recommendations</h3>

            <ul>
                ${(advice.length
                    ? advice
                    : ["Your team has a balanced role composition."]
                ).map(item => `<li>${item}</li>`).join("")}
            </ul>

            <p class="subtitle">
                This score uses a custom educational formula,
                not official Solo Leveling combat calculations.
            </p>
        `;
    }

    document.getElementById("reset-team")
        .addEventListener("click", () => {
            team = ["", "", ""];
            save();
            render();
        });

    render();
});
