import fs from "fs";
import fetch from "node-fetch";

const TMDB_API_KEY = "d7b840a9ab64365b87b2a1376ddd958d";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

async function fetchMovies(endpoint, pages = 1) {
  const movies = [];
  for (let page = 1; page <= pages; page++) {
    try {
      console.log(`Fetching ${endpoint} page ${page}...`);
      const response = await fetch(`${TMDB_BASE_URL}/movie/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`);
      const data = await response.json();

      for (const movie of data.results.slice(0, 5)) { // Only first 5 movies per page
        movies.push({
          id: movie.id,
          tmdb_id: movie.id.toString(),
          title: movie.title,
          overview: movie.overview,
          poster_url: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
          backdrop_url: movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : null,
          year: movie.release_date ? new Date(movie.release_date).getFullYear() : null,
          rating: movie.vote_average,
          category: "movie",
          runtime: null,
          tagline: null,
          genres: [],
          cast: [],
          director: null,
          imdb_id: null,
          anime_slug: null,
          anime_id: null,
          seasons: null,
          episodes_per_season: null,
          total_episodes: null,
          created_at: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error(`Error fetching movie page ${page} for ${endpoint}:`, error);
    }
  }
  return movies;
}

async function generateCatalog() {
  console.log("Generating small test catalog...");

  const catalog = [];

  // Fetch just a few movies
  console.log("Fetching movies...");
  const popularMovies = await fetchMovies("popular", 1);

  catalog.push(...popularMovies);
  console.log(`Fetched ${popularMovies.length} movies`);

  // Write to file
  fs.writeFileSync("public/catalog.json", JSON.stringify(catalog, null, 2));
  console.log(`Generated test catalog with ${catalog.length} items`);
}

generateCatalog().catch(console.error);
