import fs from "fs";
import fetch from "node-fetch";

// Load existing catalog
const existingCatalog = JSON.parse(fs.readFileSync("public/catalog.json", "utf8"));
console.log(`Starting with ${existingCatalog.length} existing items`);

// Function to fetch anime from Kitsu API
async function fetchAnimeFromKitsu(limit = 2000) {
  const anime = [];
  let offset = 0;
  const batchSize = 20; // Kitsu allows up to 20 per request

  while (offset < limit) {
    try {
      console.log(`Fetching Kitsu anime offset ${offset}/${limit}...`);
      const response = await fetch(`https://kitsu.io/api/edge/anime?page[limit]=${batchSize}&page[offset]=${offset}&sort=popularityRank`);
      const data = await response.json();

      if (!data.data || data.data.length === 0) {
        console.log(`No more Kitsu anime data at offset ${offset}`);
        break;
      }

      for (const item of data.data) {
        const attributes = item.attributes;
        
        anime.push({
          id: `kitsu_${item.id}`,
          tmdb_id: null,
          title: attributes.canonicalTitle || attributes.titles?.en || attributes.titles?.en_jp,
          overview: attributes.synopsis || attributes.description || "",
          poster_url: attributes.posterImage?.original || null,
          backdrop_url: attributes.coverImage?.original || null,
          year: attributes.startDate ? new Date(attributes.startDate).getFullYear() : null,
          rating: attributes.averageRating ? parseFloat(attributes.averageRating) / 10 : null,
          category: "anime",
          runtime: attributes.episodeLength,
          tagline: null,
          genres: attributes.genres?.map(g => g.name) || [],
          cast: [],
          director: null,
          imdb_id: null,
          anime_slug: attributes.slug || null,
          anime_id: item.id.toString(),
          seasons: 1,
          episodes_per_season: attributes.episodeCount,
          total_episodes: attributes.episodeCount,
          created_at: new Date().toISOString()
        });
      }

      offset += batchSize;

      // Small delay to avoid rate limiting
      if (offset % 100 === 0) {
        console.log(`Waiting 0.5 seconds to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`Error fetching Kitsu anime at offset ${offset}:`, error);
      break;
    }
  }

  return anime;
}

// Function to fetch anime from Jikan API (MyAnimeList)
async function fetchAnimeFromJikan(limit = 2000) {
  const anime = [];
  let page = 1;
  const perPage = 25; // Jikan allows up to 25 per request

  while (anime.length < limit) {
    try {
      console.log(`Fetching Jikan anime page ${page}...`);
      const response = await fetch(`https://api.jikan.moe/v4/top/anime?page=${page}&limit=${perPage}`);
      const data = await response.json();

      if (!data.data || data.data.length === 0) {
        console.log(`No more Jikan anime data at page ${page}`);
        break;
      }

      for (const item of data.data) {
        anime.push({
          id: `jikan_${item.mal_id}`,
          tmdb_id: null,
          title: item.title_english || item.title,
          overview: item.synopsis || "",
          poster_url: item.images?.jpg?.large_image_url || null,
          backdrop_url: null,
          year: item.aired?.from ? new Date(item.aired.from).getFullYear() : item.year,
          rating: item.score ? item.score / 10 : null,
          category: "anime",
          runtime: item.duration ? parseInt(item.duration.split(" ")[0]) : null,
          tagline: null,
          genres: item.genres?.map(g => g.name) || [],
          cast: [],
          director: null,
          imdb_id: null,
          anime_slug: item.title?.toLowerCase().replace(/[^a-z0-9]/g, "-") || null,
          anime_id: item.mal_id.toString(),
          seasons: item.seasons || 1,
          episodes_per_season: item.episodes,
          total_episodes: item.episodes,
          created_at: new Date().toISOString()
        });
      }

      page++;

      // Small delay to avoid rate limiting (Jikan has rate limits)
      if (page % 10 === 0) {
        console.log(`Waiting 1 second to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error(`Error fetching Jikan anime at page ${page}:`, error);
      break;
    }
  }

  return anime.slice(0, limit); // Ensure we don't exceed the limit
}

// Function to fetch anime from Anime-Planet API
async function fetchAnimeFromAnimePlanet(limit = 1000) {
  const anime = [];
  let page = 1;
  const perPage = 50;

  while (anime.length < limit) {
    try {
      console.log(`Fetching Anime-Planet anime page ${page}...`);
      // Note: Anime-Planet API might require different endpoint, using their public API
      const response = await fetch(`https://www.anime-planet.com/api/anime/list?page=${page}&per_page=${perPage}&sort=popularity`);
      const data = await response.json();

      if (!data.data || data.data.length === 0) {
        console.log(`No more Anime-Planet data at page ${page}`);
        break;
      }

      for (const item of data.data) {
        anime.push({
          id: `animeplanet_${item.id}`,
          tmdb_id: null,
          title: item.name,
          overview: item.summary || "",
          poster_url: item.image_url || null,
          backdrop_url: null,
          year: item.year,
          rating: item.rating ? parseFloat(item.rating) : null,
          category: "anime",
          runtime: item.episode_duration,
          tagline: null,
          genres: item.genres || [],
          cast: [],
          director: null,
          imdb_id: null,
          anime_slug: item.slug || null,
          anime_id: item.id.toString(),
          seasons: 1,
          episodes_per_season: item.episodes,
          total_episodes: item.episodes,
          created_at: new Date().toISOString()
        });
      }

      page++;

      // Small delay
      if (page % 5 === 0) {
        console.log(`Waiting 0.5 seconds...`);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`Error fetching Anime-Planet at page ${page}:`, error);
      break;
    }
  }

  return anime.slice(0, limit);
}

async function expandAnimeWithMultipleAPIs() {
  console.log("Expanding anime catalog with multiple APIs...");

  // Get existing anime count
  const existingAnime = existingCatalog.filter(item => item.category === "anime");
  console.log(`Currently have ${existingAnime.length} anime`);

  const allNewAnime = [];

  // Fetch from Kitsu API
  console.log("Fetching anime from Kitsu API...");
  const kitsuAnime = await fetchAnimeFromKitsu(1500);
  console.log(`Fetched ${kitsuAnime.length} anime from Kitsu`);
  allNewAnime.push(...kitsuAnime);

  // Fetch from Jikan API (MyAnimeList)
  console.log("Fetching anime from Jikan API (MyAnimeList)...");
  const jikanAnime = await fetchAnimeFromJikan(1500);
  console.log(`Fetched ${jikanAnime.length} anime from Jikan`);
  allNewAnime.push(...jikanAnime);

  // Try Anime-Planet (may not work due to API availability)
  try {
    console.log("Attempting to fetch anime from Anime-Planet...");
    const animePlanetAnime = await fetchAnimeFromAnimePlanet(500);
    console.log(`Fetched ${animePlanetAnime.length} anime from Anime-Planet`);
    allNewAnime.push(...animePlanetAnime);
  } catch (error) {
    console.log("Anime-Planet API not available, skipping...");
  }

  console.log(`Total fetched: ${allNewAnime.length} anime from multiple APIs`);

  // Remove existing anime from new fetch to avoid duplicates
  const existingAnimeIds = new Set(existingAnime.map(a => a.id));
  const uniqueAdditionalAnime = allNewAnime.filter(a => !existingAnimeIds.has(a.id));
  
  console.log(`After deduplication: ${uniqueAdditionalAnime.length} new anime`);

  // Combine catalogs
  const moviesAndTV = existingCatalog.filter(item => item.category !== "anime");
  const allAnime = [...existingAnime, ...uniqueAdditionalAnime];
  
  const newCatalog = [...moviesAndTV, ...allAnime];
  
  // Write to file
  fs.writeFileSync("public/catalog.json", JSON.stringify(newCatalog, null, 2));
  
  console.log(`New catalog: ${newCatalog.length} total items`);
  console.log(`Anime count: ${allAnime.length} (${Math.round(allAnime.length / existingAnime.length * 100) / 100}x increase from multiple APIs!)`);
}

expandAnimeWithMultipleAPIs().catch(console.error);
