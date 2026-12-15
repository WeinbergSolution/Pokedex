const pageSize = 30;
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("search");
const typeFilter = document.getElementById("filter");
const statusMessage = document.getElementById("status");
const grid = document.getElementById("grid");
const gridMessage = document.getElementById("gridMessage");
const pageLoading = document.getElementById("pageLoading");
const dialog = document.querySelector('[data-id="dialog"]');
const pokemonDetails = document.getElementById("pokemonDetails");
const dialogPanel = pokemonDetails.parentElement;
const searchButton = searchForm.querySelector('[data-id="search-button"]');
const loadMoreButton = document.querySelector('[data-id="load-more-button"]');
const closeButton = dialog.querySelector('[data-id="close-dialog-button"]');
const previousButton = dialog.querySelector('[data-id="prev-button"]');
const nextButton = dialog.querySelector('[data-id="next-button"]');
const homeView = { pokemon: [], results: null, total: Infinity };
let activeView = homeView;
let currentSearch = "";
let currentType = "";
let isLoading = false;
let dialogRequest = 0;
let currentPokemon = "";

function updateSearchButton() {
  searchButton.disabled = isLoading || searchInput.value.trim().length < 3;
}

function setLoading(loading) {
  isLoading = loading;
  searchInput.readOnly = loading;
  typeFilter.disabled = loading;
  loadMoreButton.disabled = loading;
  pageLoading.innerHTML = loading ? loadingTemplate("Loading Pokémon…") : "";
  updateSearchButton();
}

async function loadViewPage(view) {
  const offset = view.pokemon.length;
  const page = view.results
    ? { results: view.results.slice(offset, offset + pageSize), count: view.results.length }
    : await getPokemonPage(offset, pageSize);
  const pokemon = await Promise.all(page.results.map(({ url }) => getPokemon(url)));
  view.pokemon.push(...pokemon);
  view.total = page.count;
  return pokemon;
}

function updateGridStatus() {
  const { pokemon, total } = activeView;
  gridMessage.innerHTML = total === 0 ? noMatchTemplate() : "";
  statusMessage.textContent = total > 0 ? `Loaded: ${pokemon.length}/${total}` : "";
  loadMoreButton.hidden = pokemon.length >= total;
}

async function loadMore() {
  if (isLoading || activeView.pokemon.length >= activeView.total) return;
  setLoading(true);
  try {
    const pokemon = await loadViewPage(activeView);
    grid.insertAdjacentHTML("beforeend", pokemon.map(cardTemplate).join(""));
    updateGridStatus();
  } catch {
    statusMessage.textContent = "Could not load Pokémon. Please try again.";
  } finally {
    setLoading(false);
  }
}

async function getFilteredView(search, type) {
  if (!search && !type) return homeView;
  const entries = type ? await getPokemonByType(type) : await getPokemonIndex();
  const results = entries.filter(({ name }) => name.includes(search));
  return { pokemon: [], results, total: results.length };
}

async function getPokemonIndex() {
  const firstPage = await getPokemonPage(0, pageSize);
  const { results } = await getPokemonPage(0, firstPage.count);
  return results;
}

async function changeFilters(search, type) {
  if (isLoading || (search === currentSearch && type === currentType)) return;
  setLoading(true);
  try {
    const view = await getFilteredView(search, type);
    if (view !== homeView || !homeView.pokemon.length) await loadViewPage(view);
    applyView(view, search, type);
  } catch {
    statusMessage.textContent = "Could not update results. Please try again.";
    typeFilter.value = currentType;
  } finally {
    setLoading(false);
  }
}

function applyView(view, search, type) {
  activeView = view;
  currentSearch = search;
  currentType = type;
  grid.innerHTML = view.pokemon.map(cardTemplate).join("");
  updateGridStatus();
}

function searchPokemon(event) {
  event.preventDefault();
  const search = searchInput.value.trim().toLowerCase();
  if (search.length >= 3) changeFilters(search, currentType);
}

function onSearchInput() {
  updateSearchButton();
  if (!searchInput.value.trim() && currentSearch) changeFilters("", currentType);
}

function showPokemon(name) {
  const hash = `#/pokemon/${encodeURIComponent(name)}`;
  if (dialog.open) {
    history.replaceState(history.state, "", hash);
  } else {
    history.pushState({ pokemonDialog: true }, "", hash);
  }
  syncDialog();
}

function syncDialog() {
  const name = location.hash.match(/^#\/pokemon\/([a-z0-9-]+)$/)?.[1];
  if (name && name !== currentPokemon) loadDialog(name);
  if (!name && dialog.open) dialog.close();
}

function startDialog(name) {
  currentPokemon = name;
  dialogPanel.style.removeProperty("--type-color");
  dialog.setAttribute("aria-label", `${displayName(name)} details`);
  const canNavigate = activeView.pokemon.length > 1;
  previousButton.disabled = !canNavigate;
  nextButton.disabled = !canNavigate;
  pokemonDetails.innerHTML = loadingTemplate(`Loading ${displayName(name)}…`);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

async function loadDialog(name) {
  const request = ++dialogRequest;
  startDialog(name);
  try {
    const pokemon = await getPokemon(`pokemon/${name}/`);
    const extras = await getPokemonExtras(pokemon);
    if (request === dialogRequest && dialog.open) renderDialog(pokemon, extras);
  } catch {
    if (request === dialogRequest && dialog.open) pokemonDetails.innerHTML = dialogErrorTemplate();
  }
}

function renderDialog(pokemon, extras) {
  dialogPanel.style.setProperty("--type-color", typeColor(pokemon.types[0]));
  pokemonDetails.innerHTML = detailTemplate(pokemon, extras);
}

function onDialogClose() {
  dialogRequest++;
  currentPokemon = "";
  if (!location.hash.startsWith("#/pokemon/")) return;
  if (history.state?.pokemonDialog) {
    history.back();
  } else {
    history.replaceState(null, "", "#/");
  }
}

function navigateDialog(direction) {
  const { pokemon } = activeView;
  if (pokemon.length < 2) return;
  const index = pokemon.findIndex(({ name }) => name === currentPokemon);
  const next = index < 0
    ? (direction > 0 ? 0 : pokemon.length - 1)
    : (index + direction + pokemon.length) % pokemon.length;
  showPokemon(pokemon[next].name);
}

function onPokemonClick(event) {
  const button = event.target.closest("button[data-pokemon]");
  if (button) showPokemon(button.dataset.pokemon);
}

function onDialogClick(event) {
  if (event.target === dialog) dialog.close();
  else onPokemonClick(event);
}

function onDialogKey(event) {
  if (event.key === "ArrowLeft") navigateDialog(-1);
  if (event.key === "ArrowRight") navigateDialog(1);
}

typeFilter.insertAdjacentHTML("beforeend", Object.keys(typeColors).map(typeOptionTemplate).join(""));
searchForm.addEventListener("submit", searchPokemon);
searchInput.addEventListener("input", onSearchInput);
typeFilter.addEventListener("change", () => changeFilters(currentSearch, typeFilter.value));
loadMoreButton.addEventListener("click", loadMore);
grid.addEventListener("click", onPokemonClick);
dialog.addEventListener("click", onDialogClick);
dialog.addEventListener("keydown", onDialogKey);
dialog.addEventListener("close", onDialogClose);
closeButton.addEventListener("click", () => dialog.close());
previousButton.addEventListener("click", () => navigateDialog(-1));
nextButton.addEventListener("click", () => navigateDialog(1));
window.addEventListener("hashchange", syncDialog);
loadMore().then(syncDialog);
