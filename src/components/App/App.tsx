import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import ReactPaginateImport from "react-paginate";
import { Toaster, toast } from "react-hot-toast";

import { fetchMovies } from "../../services/movieService";
import type { Movie } from "../../types/movie";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Loader from "../Loader/Loader";
import MovieGrid from "../MovieGrid/MovieGrid";
import MovieModal from "../MovieModal/MovieModal";
import SearchBar from "../SearchBar/SearchBar";
import styles from "./App.module.css";

// react-paginate's package is CommonJS, and Vite exposes it as { default: Component }.
function unwrapComponent<T>(value: T): T {
  let current: unknown = value;

  for (let depth = 0; depth < 3; depth += 1) {
    if (typeof current === "function") {
      return current as T;
    }

    if (current === null || typeof current !== "object") {
      return current as T;
    }

    const next = (current as Record<string, unknown>).default;
    if (next === undefined || next === current) {
      return current as T;
    }

    current = next;
  }

  return current as T;
}

const ReactPaginate = unwrapComponent(ReactPaginateImport);

interface PageChangeEvent {
  selected: number;
}

function App() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies({ query, page }),
    enabled: query !== "",
    placeholderData: keepPreviousData,
  });

  const movies = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;
  const showLoader = isFetching && data === undefined;

  useEffect(() => {
    if (data && data.results.length === 0) {
      toast.error("No movies found for your request.", { id: "no-movies" });
    }
  }, [data]);

  const handleSearch = (nextQuery: string): void => {
    setSelectedMovie(null);

    if (nextQuery === query && page === 1) {
      void refetch();
      return;
    }

    setQuery(nextQuery);
    setPage(1);
  };

  const handlePageChange = (event: PageChangeEvent): void => {
    setPage(event.selected + 1);
  };

  return (
    <div className={styles.app}>
      <SearchBar onSubmit={handleSearch} />

      {showLoader && <Loader />}
      {isError && !isFetching && <ErrorMessage />}
      {!showLoader && !isError && movies.length > 0 && (
        <MovieGrid movies={movies} onSelect={setSelectedMovie} />
      )}

      {!showLoader && !isError && totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={handlePageChange}
          forcePage={page - 1}
          containerClassName={styles.pagination}
          activeClassName={styles.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
      <Toaster position="top-right" />
    </div>
  );
}

export default App;
