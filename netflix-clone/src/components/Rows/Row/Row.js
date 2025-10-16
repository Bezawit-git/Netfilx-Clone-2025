import React, { useEffect, useState } from "react";
import "./Row.css";
import axios from "../../../utils/axios";
import movieTrailer from "movie-trailer";
import YouTube from "react-youtube";

const Row = ({ title, fetchUrl, isLargeRow, direction = "left" }) => {
  const [movies, setMovie] = useState([]);
  const [trailerUrl, setTrailerUrl] = useState("");
  const base_url = "https://image.tmdb.org/t/p/original";

  useEffect(() => {
    (async () => {
      try {
        console.log(fetchUrl);
        const request = await axios.get(
          `https://api.themoviedb.org/3${fetchUrl}`
        );
        console.log(request);
        setMovie(request.data.results);
      } catch (error) {
        console.log("error", error);
      }
    })();
  }, [fetchUrl]);

  const handleClick = async (movie) => {
    if (trailerUrl) {
      setTrailerUrl("");
    } else {
      try {
        const mediaType =
          movie?.media_type || (movie?.first_air_date ? "tv" : "movie");
        const response = await axios.get(
          `https://api.themoviedb.org/3/${mediaType}/${movie.id}/videos?api_key=cb9a4f447dd7b983bb53841fcac005da`
        );

        const videos = response.data.results;
        if (videos.length > 0) {
          const trailer =
            videos.find(
              (vid) => vid.type === "Trailer" && vid.site === "YouTube"
            ) || videos[0];

          setTrailerUrl(trailer.key);
        } else {
          alert(`No trailer found for "${movie?.title || movie?.name}"`);
        }
      } catch (error) {
        console.error("Error fetching trailer:", error);
      }
    }
  };

  const opts = {
    height: "390",
    width: "100%",
    playerVars: {
      autoplay: 1,
    },
  };

  return (
    <div className="row">
      <h1>{title}</h1>
      <div
        className={`row__posters ${
          direction === "left" ? "scroll-left" : "scroll-right"
        }`}
      >
        {movies?.map((movie, index) => (
          <img
            onClick={() => handleClick(movie)}
            key={index}
            src={`${base_url}${
              isLargeRow ? movie.poster_path : movie.backdrop_path
            }`}
            alt={movie.name}
            className={`row__poster ${isLargeRow && "row__posterLarge"}`}
          />
        ))}
      </div>
      {<div>{trailerUrl && <YouTube videoId={trailerUrl} opts={opts} />}</div>}
    </div>
  );
};

export default Row;
