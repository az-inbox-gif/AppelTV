import fs from "fs";
import fetch from "node-fetch";

const TMDB_API_KEY = "d7b840a9ab64365b87b2a1376ddd958d";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

async function fetchMovies(endpoint, pages = 5) {
  const movies = [];
  for (let page = 1; page <= pages; page++) {
    try {
      console.log(`Fetching ${endpoint} movies page ${page}/${pages}...`);
      const response = await fetch(`${TMDB_BASE_URL}/movie/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`);
      const data = await response.json();

      for (const movie of data.results.slice(0, 15)) { // 15 movies per page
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
          genres: movie.genre_ids || [],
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

async function fetchTVShows(endpoint, pages = 5) {
  const shows = [];
  for (let page = 1; page <= pages; page++) {
    try {
      console.log(`Fetching ${endpoint} TV shows page ${page}/${pages}...`);
      const response = await fetch(`${TMDB_BASE_URL}/tv/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`);
      const data = await response.json();

      for (const show of data.results.slice(0, 15)) { // 15 shows per page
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
          runtime: null,
          tagline: null,
          genres: show.genre_ids || [],
          cast: [],
          director: null,
          imdb_id: null,
          anime_slug: null,
          anime_id: null,
          seasons: show.number_of_seasons || null,
          episodes_per_season: null,
          total_episodes: show.number_of_episodes || null,
          created_at: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error(`Error fetching TV page ${page} for ${endpoint}:`, error);
    }
  }
  return shows;
}

async function fetchAnime(pages = 10) {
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
    } catch (error) {
      console.error(`Error fetching anime page ${page}:`, error);
      break;
    }
  }

  return anime;
}

async function generateLargeCatalog() {
  console.log("Generating large comprehensive catalog...");

  const catalog = [];

  // Fetch movies - more pages for larger catalog
  console.log("Fetching movies...");
  const popularMovies = await fetchMovies("popular", 15);
  const topRatedMovies = await fetchMovies("top_rated", 15);
  const nowPlayingMovies = await fetchMovies("now_playing", 10);
  const upcomingMovies = await fetchMovies("upcoming", 10);

  const allMovies = [...popularMovies, ...topRatedMovies, ...nowPlayingMovies, ...upcomingMovies];
  const uniqueMovies = allMovies.filter((movie, index, self) =>
    index === self.findIndex(m => m.id === movie.id)
  );

  catalog.push(...uniqueMovies);
  console.log(`Fetched ${uniqueMovies.length} movies`);

  // Fetch TV shows - more pages for larger catalog
  console.log("Fetching TV shows...");
  const popularTV = await fetchTVShows("popular", 15);
  const topRatedTV = await fetchTVShows("top_rated", 15);
  const onTheAirTV = await fetchTVShows("on_the_air", 10);
  const airingTodayTV = await fetchTVShows("airing_today", 10);

  const allTV = [...popularTV, ...topRatedTV, ...onTheAirTV, ...airingTodayTV];
  const uniqueTV = allTV.filter((show, index, self) =>
    index === self.findIndex(s => s.id === show.id)
  );

  catalog.push(...uniqueTV);
  console.log(`Fetched ${uniqueTV.length} TV shows`);

  // Fetch anime - more pages for larger catalog
  console.log("Fetching anime...");
  const anime = await fetchAnime(30);
  catalog.push(...anime);
  console.log(`Fetched ${anime.length} anime`);

  // Write to file
  fs.writeFileSync("public/catalog.json", JSON.stringify(catalog, null, 2));
  console.log(`Generated large catalog with ${catalog.length} items`);
}

generateLargeCatalog().catch(console.error);
