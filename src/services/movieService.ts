import axios, { type AxiosResponse } from "axios";

import type { Movie } from "../types/movie";

interface MoviesResponse {
  results: Movie[];
  total_pages: number;
}

interface FetchMoviesParams {
  query: string;
  page: number;
}

const api = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
  },
});

export async function fetchMovies({
  query,
  page,
}: FetchMoviesParams): Promise<MoviesResponse> {
  const params: FetchMoviesParams = { query, page };
  const response: AxiosResponse<MoviesResponse> = await api.get(
    "/search/movie",
    {
      params,
    },
  );

  return response.data;
}
