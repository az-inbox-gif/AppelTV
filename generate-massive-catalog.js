import fs from "fs";
import fetch from "node-fetch";

const TMDB_API_KEY = "d7b840a9ab64365b87b2a1376ddd958d"; // Replace with your TMDB API key
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

// Function to fetch movies from TMDB (5x more pages)
async function fetchMovies(endpoint, pages = 50) {
  const movies = [];
  for (let page = 1; page <= pages; page++) {
    try {
      console.log(`Fetching ${endpoint} movies page ${page}/${pages}...`);
      const response = await fetch(`${TMDB_BASE_URL}/movie/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`);
      const data = await response.json();

      for (const movie of data.results) {
        const details = await fetch(`${TMDB_BASE_URL}/movie/${movie.id}?api_key=${TMDB_API_KEY}&append_to_response=credits`);
        const movieDetails = await details.json();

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
          runtime: movieDetails.runtime,
          tagline: movieDetails.tagline,
          genres: movieDetails.genres.map(g => g.name),
          cast: movieDetails.credits.cast.slice(0, 10).map(c => c.name),
          director: movieDetails.credits.crew.find(c => c.job === "Director")?.name || null,
          imdb_id: movieDetails.imdb_id,
          anime_slug: null,
          anime_id: null,
          seasons: null,
          episodes_per_season: null,
          total_episodes: null,
          created_at: new Date().toISOString()
        });
      }

      // Add delay to avoid rate limiting
      if (page % 10 === 0) {
        console.log(`Waiting 2 seconds to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error(`Error fetching movie page ${page} for ${endpoint}:`, error);
    }
  }
  return movies;
}

// Function to fetch TV shows from TMDB (5x more pages)
async function fetchTVShows(endpoint, pages = 50) {
  const shows = [];
  for (let page = 1; page <= pages; page++) {
    try {
      console.log(`Fetching ${endpoint} TV shows page ${page}/${pages}...`);
      const response = await fetch(`${TMDB_BASE_URL}/tv/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`);
      const data = await response.json();

      for (const show of data.results) {
        const details = await fetch(`${TMDB_BASE_URL}/tv/${show.id}?api_key=${TMDB_API_KEY}&append_to_response=credits`);
        const showDetails = await details.json();

        shows.push({
          id: show.id,
          tmdb_id: show.id.toString(),
          title: show.name,
          overview: show.overview,
          poster_url: show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : null,
          backdrop_url: show.backdrop_path ? `https://image.tmdb.org/t/p/w1280${show.backdrop_path}` : null,
          year: show.first_air_date ? new Date(show.first_air_date).getFullYear() : null,
          rating: show.vote_average,
          category: "tv",
          runtime: showDetails.episode_run_time?.[0] || null,
          tagline: showDetails.tagline,
          genres: showDetails.genres.map(g => g.name),
          cast: showDetails.credits.cast.slice(0, 10).map(c => c.name),
          director: showDetails.created_by?.[0]?.name || null,
          imdb_id: showDetails.external_ids?.imdb_id || null,
          anime_slug: null,
          anime_id: null,
          seasons: showDetails.number_of_seasons,
          episodes_per_season: showDetails.episodes_per_season || null,
          total_episodes: showDetails.number_of_episodes,
          created_at: new Date().toISOString()
        });
      }

      // Add delay to avoid rate limiting
      if (page % 10 === 0) {
        console.log(`Waiting 2 seconds to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error(`Error fetching TV page ${page} for ${endpoint}:`, error);
    }
  }
  return shows;
}

// Function to fetch anime from AniList (5x more pages)
async function fetchAnime(pages = 100) {
  const anime = [];
  let page = 1;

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
            extraLarge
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
          characters {
            nodes {
              name {
                full
              }
            }
          }
        }
      }
    }
  `;

  while (page <= pages) {
    try {
      console.log(`Fetching anime page ${page}/${pages}...`);
      const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { page } })
      });

      const data = await response.json();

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
          cast: item.characters.nodes.slice(0, 10).map(c => c.name.full),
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

      // Add delay to avoid rate limiting
      if (page % 10 === 0) {
        console.log(`Waiting 1 second to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error(`Error fetching anime page ${page}:`, error);
      break;
    }
  }

  return anime;
}

async function generateLargeCatalog() {
  console.log("Generating massive 5x larger catalog...");

  if (TMDB_API_KEY === "your_api_key_here") {
    console.error("Please set your TMDB API key in the script");
    return;
  }

  const catalog = [];

  // Fetch movies (5x more: 50 pages per endpoint = 200 total pages)
  console.log("Fetching movies...");
  const popularMovies = await fetchMovies("popular", 50);
  const topRatedMovies = await fetchMovies("top_rated", 50);
  const nowPlayingMovies = await fetchMovies("now_playing", 50);
  const upcomingMovies = await fetchMovies("upcoming", 50);

  // Remove duplicates
  const allMovies = [...popularMovies, ...topRatedMovies, ...nowPlayingMovies, ...upcomingMovies];
  const uniqueMovies = allMovies.filter((movie, index, self) =>
    index === self.findIndex(m => m.id === movie.id)
  );

  catalog.push(...uniqueMovies);
  console.log(`Fetched ${uniqueMovies.length} movies`);

  // Fetch TV shows (5x more: 50 pages per endpoint = 200 total pages)
  console.log("Fetching TV shows...");
  const popularTV = await fetchTVShows("popular", 50);
  const topRatedTV = await fetchTVShows("top_rated", 50);
  const onTheAirTV = await fetchTVShows("on_the_air", 50);
  const airingTodayTV = await fetchTVShows("airing_today", 50);

  const allTV = [...popularTV, ...topRatedTV, ...onTheAirTV, ...airingTodayTV];
  const uniqueTV = allTV.filter((show, index, self) =>
    index === self.findIndex(s => s.id === show.id)
  );

  catalog.push(...uniqueTV);
  console.log(`Fetched ${uniqueTV.length} TV shows`);

  // Fetch anime (5x more: 100 pages)
  console.log("Fetching anime...");
  const anime = await fetchAnime(100);
  catalog.push(...anime);
  console.log(`Fetched ${anime.length} anime`);

  // Write to file
  fs.writeFileSync("public/catalog.json", JSON.stringify(catalog, null, 2));
  console.log(`Generated massive catalog with ${catalog.length} items (5x larger!)`);
}

generateLargeCatalog().catch(console.error);
