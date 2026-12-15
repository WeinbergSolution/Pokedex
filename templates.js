const typeColors = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD",
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function displayName(name) {
  return name.replace(/(^|-)([a-z])/g, (_, prefix, letter) => prefix + letter.toUpperCase());
}

function formatId(id) {
  return `#${String(id).padStart(3, "0")}`;
}

function typeColor(type) {
  return Object.hasOwn(typeColors, type) ? typeColors[type] : typeColors.normal;
}

function typeOptionTemplate(type) {
  return `<option value="${type}">${displayName(type)}</option>`;
}

function typeBadgeTemplate(type) {
  return `<span class="type-badge" style="--badge-color: ${typeColor(type)}">${escapeHtml(type)}</span>`;
}

function cardTemplate(pokemon) {
  const name = escapeHtml(displayName(pokemon.name));
  const types = pokemon.types.map(typeBadgeTemplate).join("");
  return `
    <li class="pokemon-item">
      <button class="pokemon-card" type="button" data-id="card" data-pokemon="${escapeHtml(pokemon.name)}"
        aria-label="View ${name}" style="--type-color: ${typeColor(pokemon.types[0])}">
        <span class="card-title"><span>${name}</span><small>${formatId(pokemon.id)}</small></span>
        <img class="card-image" data-id="card-image" src="${escapeHtml(pokemon.image)}" alt="${name}" loading="lazy" />
        <span class="card-types">${types}</span>
      </button>
    </li>`;
}

function noMatchTemplate() {
  return '<p class="grid-message" data-id="not-found">No match found.</p>';
}

function loadingTemplate(message) {
  return `
    <div class="loading-screen" role="status">
      <img src="./assets/pokemon-ball.svg" alt="" width="64" height="64" />
      <p>${escapeHtml(message)}</p>
    </div>`;
}

function detailTemplate(pokemon, extras) {
  return `
    <div class="detail-profile">
      ${detailHeadingTemplate(pokemon, extras.genus)}
      ${detailImageTemplate(pokemon)}
      ${detailInfoTemplate(pokemon, extras.description)}
    </div>
    <div class="japanese-name" lang="ja">${escapeHtml(extras.japaneseName || "")}</div>
    <footer class="detail-footer">
      ${descriptionSectionTemplate("Abilities", extras.abilityDetails)}
      ${descriptionSectionTemplate("Moves", extras.moveDetails)}
      ${evolutionSectionTemplate(extras.chain)}
    </footer>`;
}

function detailHeadingTemplate(pokemon, genus) {
  return `
    <div class="detail-heading">
      <span class="detail-number" aria-hidden="true">${formatId(pokemon.id)}</span>
      <span class="detail-genus">${escapeHtml(genus || "")}</span>
      <h2>${escapeHtml(displayName(pokemon.name))}</h2>
    </div>`;
}

function detailImageTemplate(pokemon) {
  return `
    <div class="detail-artwork">
      <img data-id="dialog-image" src="${escapeHtml(pokemon.image)}" alt="${escapeHtml(displayName(pokemon.name))}" />
    </div>`;
}

function detailInfoTemplate(pokemon, description) {
  const badges = pokemon.types.map(typeBadgeTemplate).join("");
  return `
    <div class="detail-info">
      <div class="detail-types">${badges}</div>
      <p>Height ${pokemon.height / 10} m</p>
      <p>Weight ${pokemon.weight / 10} kg</p>
      <ul class="stats" aria-label="Base stats">${pokemon.stats.map(statTemplate).join("")}</ul>
      <p>${escapeHtml(description || "")}</p>
    </div>`;
}

function statTemplate({ name, value }) {
  const label = name === "hp" ? "HP" : name.replaceAll("-", " ");
  const width = Math.min(value / 2, 100);
  return `
    <li>
      <span>${escapeHtml(label)}</span>
      <span class="stat-track"><span class="stat-value" style="--stat-width: ${width}%">${value}</span></span>
    </li>`;
}

function descriptionSectionTemplate(title, entries) {
  if (!entries.length) return "";
  return `
    <section>
      <h3>${title}</h3>
      <ul>${entries.map(descriptionTemplate).join("")}</ul>
    </section>`;
}

function descriptionTemplate({ name, description }) {
  const label = escapeHtml(name.replaceAll("-", " "));
  const tooltip = description ? `<span class="tooltip" role="tooltip">${escapeHtml(description)}</span>` : "";
  const focus = description ? ' tabindex="0"' : "";
  return `<li class="tooltip-target"${focus}>${label}${tooltip}</li>`;
}

function evolutionSectionTemplate(evolutions) {
  if (!evolutions.length) return "";
  return `
    <section>
      <h3>Evolutions</h3>
      <ul class="evolutions">${evolutions.map(evolutionTemplate).join("")}</ul>
    </section>`;
}

function evolutionTemplate(pokemon) {
  const name = escapeHtml(displayName(pokemon.name));
  return `
    <li>
      <button type="button" class="tooltip-target evolution" data-pokemon="${escapeHtml(pokemon.name)}" aria-label="View ${name}">
        <img src="${escapeHtml(pokemon.image)}" alt="${name}" width="125" height="125" loading="lazy" />
        <span class="tooltip" aria-hidden="true">${name}</span>
      </button>
    </li>`;
}

function dialogErrorTemplate() {
  return '<p class="dialog-error" role="status">Could not load Pokémon details.</p>';
}
