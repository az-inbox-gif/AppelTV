import fs from "fs";
import fetch from "node-fetch";

// Load existing catalog
const existingCatalog = JSON.parse(fs.readFileSync("public/catalog.json", "utf8"));
console.log(`Starting with ${existingCatalog.length} existing items`);

// Function to fetch additional anime from AniList
async function fetchMoreAnime(startPage = 31, totalPages = 200) {
  const anime = [];
  let page = startPage;

  const query = `
    query ($page: Int) {
      Page(page: $page, perPage: 50) {
        media(type: ANIME, sort: POPULARITY_DESC) {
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

  while (page <= totalPages) {
    try {
      console.log(`Fetching anime page ${page}/${totalPages}...`);
      const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { page } })
      });

      const data = await response.json();

      if (!data.data?.Page?.media || data.data.Page.media.length === 0) {
        console.log(`No more anime data at page ${page}`);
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
      console.error(`Error fetching anime page ${page}:`, error);
      break;
    }
  }

  return anime;
}

async function expandAnimeCatalog() {
  console.log("Expanding anime catalog 3x...");

  // Get existing anime count
  const existingAnime = existingCatalog.filter(item => item.category === "anime");
  console.log(`Currently have ${existingAnime.length} anime`);

  // Fetch additional anime (starting from page 31 to avoid duplicates)
  const additionalAnime = await fetchMoreAnime(31, 200);
  console.log(`Fetched ${additionalAnime.length} additional anime`);

  // Remove existing anime from new fetch to avoid duplicates
  const existingAnimeIds = new Set(existingAnime.map(a => a.id));
  const uniqueAdditionalAnime = additionalAnime.filter(a => !existingAnimeIds.has(a.id));
  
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

expandAnimeCatalog().catch(console.error);
