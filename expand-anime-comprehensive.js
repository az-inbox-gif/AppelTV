import fs from "fs";
import fetch from "node-fetch";

// Load existing catalog
const existingCatalog = JSON.parse(fs.readFileSync("public/catalog.json", "utf8"));
console.log(`Starting with ${existingCatalog.length} existing items`);

// Function to fetch anime with different sorting methods
async function fetchAnimeBySort(sortMethod, maxPages = 30) {
  const anime = [];
  let page = 1;

  const query = `
    query ($page: Int, $sort: [MediaSort]) {
      Page(page: $page, perPage: 50) {
        media(type: ANIME, sort: $sort) {
          id
          title {
            english
            romaji
          }
          description
          coverImage {
            large
          }
          bannerImage
          seasonYear
          averageScore
          episodes
          duration
          genres
          studios {
            nodes {
              name
            }
          }
        }
      }
    }
  `;

  while (page <= maxPages) {
    try {
      console.log(`Fetching anime page ${page}/${maxPages} with sort: ${sortMethod}...`);
      const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { page, sort: sortMethod } })
      });

      const data = await response.json();

      if (!data.data?.Page?.media || data.data.Page.media.length === 0) {
        console.log(`No more anime data for ${sortMethod} at page ${page}`);
        break;
      }

      for (const item of data.data.Page.media) {
        anime.push({
          id: item.id,
          tmdb_id: null,
          title: item.title.english || item.title.romaji,
          overview: item.description?.replace(/<[^>]*>/g, "") || "",
          poster_url: item.coverImage?.large || null,
          backdrop_url: item.bannerImage || null,
          year: item.seasonYear,
          rating: item.averageScore ? item.averageScore / 10 : null,
          category: "anime",
          runtime: item.duration,
          tagline: null,
          genres: item.genres,
          cast: [],
          director: item.studios.nodes[0]?.name || null,
          imdb_id: null,
          anime_slug: item.title.romaji?.toLowerCase().replace(/[^a-z0-9]/g, "-") || null,
          anime_id: item.id.toString(),
          seasons: 1,
          episodes_per_season: item.episodes,
          total_episodes: item.episodes,
          created_at: new Date().toISOString()
        });
      }

      page++;

      // Small delay to avoid rate limiting
      if (page % 10 === 0) {
        console.log(`Waiting 0.5 seconds to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`Error fetching anime page ${page} with sort ${sortMethod}:`, error);
      break;
    }
  }

  return anime;
}

// Function to fetch anime by year ranges
async function fetchAnimeByYear(startYear, endYear, maxPages = 20) {
  const anime = [];
  let page = 1;

  const query = `
    query ($page: Int, $startYear: Int, $endYear: Int) {
      Page(page: $page, perPage: 50) {
        media(type: ANIME, seasonYear_greater: $startYear, seasonYear_lesser: $endYear, sort: POPULARITY_DESC) {
          id
          title {
            english
            romaji
          }
          description
          coverImage {
            large
          }
          bannerImage
          seasonYear
          averageScore
          episodes
          duration
          genres
          studios {
            nodes {
              name
            }
          }
        }
      }
    }
  `;

  while (page <= maxPages) {
    try {
      console.log(`Fetching anime from ${startYear}-${endYear}, page ${page}/${maxPages}...`);
      const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { page, startYear, endYear } })
      });

      const data = await response.json();

      if (!data.data?.Page?.media || data.data.Page.media.length === 0) {
        console.log(`No more anime data for years ${startYear}-${endYear} at page ${page}`);
        break;
      }

      for (const item of data.data.Page.media) {
        anime.push({
          id: item.id,
          tmdb_id: null,
          title: item.title.english || item.title.romaji,
          overview: item.description?.replace(/<[^>]*>/g, "") || "",
          poster_url: item.coverImage?.large || null,
          backdrop_url: item.bannerImage || null,
          year: item.seasonYear,
          rating: item.averageScore ? item.averageScore / 10 : null,
          category: "anime",
          runtime: item.duration,
          tagline: null,
          genres: item.genres,
          cast: [],
          director: item.studios.nodes[0]?.name || null,
          imdb_id: null,
          anime_slug: item.title.romaji?.toLowerCase().replace(/[^a-z0-9]/g, "-") || null,
          anime_id: item.id.toString(),
          seasons: 1,
          episodes_per_season: item.episodes,
          total_episodes: item.episodes,
          created_at: new Date().toISOString()
        });
      }

      page++;

      // Small delay to avoid rate limiting
      if (page % 10 === 0) {
        console.log(`Waiting 0.5 seconds to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`Error fetching anime for years ${startYear}-${endYear}, page ${page}:`, error);
      break;
    }
  }

  return anime;
}

async function expandAnimeCatalogComprehensive() {
  console.log("Expanding anime catalog comprehensively...");

  // Get existing anime count
  const existingAnime = existingCatalog.filter(item => item.category === "anime");
  console.log(`Currently have ${existingAnime.length} anime`);

  const allNewAnime = [];

  // Fetch anime with different sorting methods
  const sortMethods = [
    "SCORE_DESC",
    "TRENDING_DESC", 
    "FAVOURITES_DESC",
    "START_DATE_DESC",
    "END_DATE_DESC"
  ];

  for (const sortMethod of sortMethods) {
    console.log(`Fetching anime with sort: ${sortMethod}`);
    const anime = await fetchAnimeBySort(sortMethod, 20); // 20 pages per sort method
    allNewAnime.push(...anime);
  }

  // Fetch anime by year ranges
  const yearRanges = [
    [2020, 2024], // Recent anime
    [2015, 2019], // Mid-recent
    [2010, 2014], // Older but popular
    [2005, 2009], // Classic era
    [2000, 2004], // Early 2000s
    [1995, 1999], // 90s classics
  ];

  for (const [startYear, endYear] of yearRanges) {
    console.log(`Fetching anime from years ${startYear}-${endYear}`);
    const anime = await fetchAnimeByYear(startYear, endYear, 15); // 15 pages per year range
    allNewAnime.push(...anime);
  }

  console.log(`Fetched ${allNewAnime.length} total additional anime`);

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
  console.log(`Anime count: ${allAnime.length} (${Math.round(allAnime.length / existingAnime.length * 100) / 100}x increase)`);
}

expandAnimeCatalogComprehensive().catch(console.error);
