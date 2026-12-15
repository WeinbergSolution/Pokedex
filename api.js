const apiRoot = "https://pokeapi.co/api/v2/";
const cachedRequests = new Map();
const cachedPokemon = new Map();
const cacheAge = 24 * 60 * 60 * 1000;

function getApiData(path, select) {
  const url = new URL(path, apiRoot);
  url.pathname = url.pathname.replace(/\/?$/, "/");
  const key = `pokedex-v2:${url.href}`;
  if (!cachedRequests.has(key)) {
    cachedRequests.set(key, fetchApiData(url, key, select).catch((error) => {
      cachedRequests.delete(key);
      throw error;
    }));
  }
  return cachedRequests.get(key);
}

async function fetchApiData(url, key, select) {
  const stored = readApiCache(key);
  if (stored) return stored;
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  const data = select(await response.json());
  writeApiCache(key, data);
  return data;
}

function readApiCache(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored && Date.now() - stored.savedAt < cacheAge) return stored.data;
  } catch {
    return null;
  }
  return null;
}

function writeApiCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    return;
  }
}

function getPokemonPage(offset, limit) {
  return getApiData(`pokemon/?offset=${offset}&limit=${limit}`, ({ count, results }) => ({ count, results }));
}

function getPokemonByType(type) {
  return getApiData(`type/${type}/`, ({ pokemon }) => pokemon.map((entry) => entry.pokemon));
}

function resourceId(path) {
  return new URL(path, apiRoot).pathname.split("/").filter(Boolean).at(-1);
}

async function getPokemon(path) {
  const key = resourceId(path);
  if (cachedPokemon.has(key)) return cachedPokemon.get(key);
  const pokemon = await getApiData(path, selectPokemon);
  cachedPokemon.set(String(pokemon.id), pokemon);
  cachedPokemon.set(pokemon.name, pokemon);
  return pokemon;
}

function selectPokemon({ id, name, height, weight, sprites, species, stats, types, abilities, moves }) {
  return {
    id, name, height, weight,
    image: sprites.other?.dream_world?.front_default
      || sprites.other?.["official-artwork"]?.front_default
      || sprites.front_default || "./assets/pokemon-ball.svg",
    types: types.map(({ type }) => type.name),
    stats: stats.map(({ stat, base_stat: value }) => ({ name: stat.name, value })),
    speciesUrl: species.url,
    abilities: abilities.map(({ ability }) => ability),
    moves: moves.slice(0, 4).map(({ move }) => move),
  };
}

function englishText(entries) {
  return entries?.find(({ language }) => language.name === "en")
    ?.flavor_text?.replace(/\s+/g, " ") || "";
}

function selectSpecies({ genera, names, flavor_text_entries: entries, evolution_chain: chain }) {
  return {
    genus: genera.find(({ language }) => language.name === "en")?.genus || "",
    japaneseName: names.find(({ language }) => language.name === "ja")?.name || "",
    description: englishText(entries),
    evolutionUrl: chain?.url,
  };
}

function getDescription({ url }) {
  return getApiData(url, ({ name, flavor_text_entries: entries }) => ({
    name,
    description: englishText(entries),
  }));
}

function getEvolutionPaths({ species, evolves_to: branches }) {
  return [`pokemon/${resourceId(species.url)}/`, ...branches.flatMap(getEvolutionPaths)];
}

async function getEvolutions(url) {
  if (!url) return [];
  const paths = await getApiData(url, ({ chain }) => getEvolutionPaths(chain));
  const evolutions = await Promise.allSettled(paths.map(getPokemon));
  return evolutions.filter(({ status }) => status === "fulfilled").map(({ value }) => value);
}

async function getPokemonExtras(pokemon) {
  const species = getApiData(pokemon.speciesUrl, selectSpecies).catch(() => ({}));
  const evolutions = species.then(({ evolutionUrl }) => getEvolutions(evolutionUrl)).catch(() => []);
  const abilities = pokemon.abilities.map(getExtraDescription);
  const moves = pokemon.moves.map(getExtraDescription);
  const [profile, chain, abilityDetails, moveDetails] = await Promise.all([
    species, evolutions, Promise.all(abilities), Promise.all(moves),
  ]);
  return { ...profile, chain, abilityDetails, moveDetails };
}

function getExtraDescription(entry) {
  return getDescription(entry).catch(() => ({ name: entry.name, description: "" }));
}
