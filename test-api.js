import fs from "fs";
import fetch from "node-fetch";

const TMDB_API_KEY = "d7b840a9ab64365b87b2a1376ddd958d";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

async function testAPI() {
  console.log("Testing TMDB API...");
  try {
    const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=1`);
    const data = await response.json();
    console.log("API test successful!");
    console.log(`Found ${data.results.length} movies`);
    return data.results.length > 0;
  } catch (error) {
    console.error("API test failed:", error);
    return false;
  }
}

testAPI().then(success => {
  if (success) {
    console.log("API key is working!");
  } else {
    console.log("API key is not working");
  }
});
