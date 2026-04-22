import fs from "fs";
import fetch from "node-fetch";

const TMDB_API_KEY = "d7b840a9ab64365b87b2a1376ddd958d";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

// Fast function to fetch movies from TMDB (basic info only for speed)
async function fetchMovies(endpoint, pages = 100) {
  const movies = [];
  for (let page = 1; page <= pages; page++) {
    try {
      console.log(`Fetching ${endpoint} movies page ${page}/${pages}...`);
      const response = await fetch(`${TMDB_BASE_URL}/movie/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`);
      const data = await response.json();

      for (const movie of data.results.slice(0, 20)) { // 20 movies per page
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

      // Small delay to avoid rate limiting
      if (page % 20 === 0) {
        console.log(`Waiting 1 second to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error(`Error fetching movie page ${page} for ${endpoint}:`, error);
    }
  }
  return movies;
}

// Fast function to fetch TV shows from TMDB (basic info only for speed)
async function fetchTVShows(endpoint, pages = 100) {
  const shows = [];
  for (let page = 1; page <= pages; page++) {
    try {
      console.log(`Fetching ${endpoint} TV shows page ${page}/${pages}...`);
      const response = await fetch(`${TMDB_BASE_URL}/tv/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`);
      const data = await response.json();

      for (const show of data.results.slice(0, 20)) { // 20 shows per page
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

      // Small delay to avoid rate limiting
      if (page % 20 === 0) {
        console.log(`Waiting 1 second to avoid rate limiting...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error(`Error fetching TV page ${page} for ${endpoint}:`, error);
    }
  }
  return shows;
}

// Enhanced function to fetch anime from AniList (3x more content)
async function fetchAnime() {
  const anime = [];
  const sortOptions = [
    "POPULARITY_DESC",
    "SCORE_DESC", 
    "TRENDING_DESC",
    "FAVOURITES_DESC",
    "START_DATE_DESC",
    "END_DATE_DESC"
  ];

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

  for (const sortOption of sortOptions) {
    console.log(`Fetching anime with sort: ${sortOption}...`);
    let page = 1;
    let pagesFetched = 0;
    
    while (page <= 100 && pagesFetched < 50) { // Limit to 50 pages per sort method
      try {
        const response = await fetch("https://graphql.anilist.co", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ query, variables: { page, sort: sortOption } })
        });

        const data = await response.json();

        if (!data.data?.Page?.media || data.data.Page.media.length === 0) {
          break; // No more data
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
        pagesFetched++;

        // Small delay to avoid rate limiting
        if (page % 10 === 0) {
          console.log(`Waiting 0.5 seconds to avoid rate limiting...`);
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (error) {
        console.error(`Error fetching anime page ${page} with sort ${sortOption}:`, error);
        break;
      }
    }
  }

  return anime;
}

async function generateLargeCatalogWithMoreAnime() {
  console.log("Generating large catalog with 3x more anime...");

  const catalog = [];

  // Fetch movies (keep same as before)
  console.log("Fetching movies...");
  const popularMovies = await fetchMovies("popular", 100);
  const topRatedMovies = await fetchMovies("top_rated", 100);
  const nowPlayingMovies = await fetchMovies("now_playing", 100);
  const upcomingMovies = await fetchMovies("upcoming", 100);

  const allMovies = [...popularMovies, ...topRatedMovies, ...nowPlayingMovies, ...upcomingMovies];
  const uniqueMovies = allMovies.filter((movie, index, self) =>
    index === self.findIndex(m => m.id === movie.id)
  );

  catalog.push(...uniqueMovies);
  console.log(`Fetched ${uniqueMovies.length} movies`);

  // Fetch TV shows (keep same as before)
  console.log("Fetching TV shows...");
  const popularTV = await fetchTVShows("popular", 100);
  const topRatedTV = await fetchTVShows("top_rated", 100);
  const onTheAirTV = await fetchTVShows("on_the_air", 100);
  const airingTodayTV = await fetchTVShows("airing_today", 100);

  const allTV = [...popularTV, ...topRatedTV, ...onTheAirTV, ...airingTodayTV];
  const uniqueTV = allTV.filter((show, index, self) =>
    index === self.findIndex(s => s.id === show.id)
  );

  catalog.push(...uniqueTV);
  console.log(`Fetched ${uniqueTV.length} TV shows`);

  // Fetch anime (3x more using multiple sort methods)
  console.log("Fetching anime (3x larger collection)...");
  const anime = await fetchAnime();
  const uniqueAnime = anime.filter((item, index, self) =>
    index === self.findIndex(a => a.id === item.id)
  );
  
  catalog.push(...uniqueAnime);
  console.log(`Fetched ${uniqueAnime.length} anime (3x larger!)`);

  // Write to file
  fs.writeFileSync("public/catalog.json", JSON.stringify(catalog, null, 2));
  console.log(`Generated large catalog with ${catalog.length} items (anime 3x larger!)`);
}

generateLargeCatalogWithMoreAnime().catch(console.error);
