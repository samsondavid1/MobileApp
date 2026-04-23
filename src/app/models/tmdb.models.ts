export interface MovieSummary {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  release_date?: string | null;
}

export interface MovieSearchResponse {
  page: number;
  results: MovieSummary[];
}

export interface MovieDetails extends MovieSummary {
  homepage?: string | null;
  runtime?: number | null;
}

export interface MovieCastMember {
  id: number;
  name: string;
  profile_path: string | null;
  character?: string | null;
  known_for_department?: string | null;
}

export interface MovieCrewMember {
  id: number;
  name: string;
  profile_path: string | null;
  job?: string | null;
  department?: string | null;
  known_for_department?: string | null;
}

export interface MovieCreditsResponse {
  id: number;
  cast: MovieCastMember[];
  crew: MovieCrewMember[];
}

export interface PersonDetails {
  id: number;
  name: string;
  profile_path: string | null;
  also_known_as: string[];
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  biography: string | null;
}

export interface PersonMovieCredit {
  id: number;
  title: string;
  poster_path: string | null;
  release_date?: string | null;
}

export interface PersonMovieCreditsResponse {
  cast: PersonMovieCredit[];
  crew: PersonMovieCredit[];
}
