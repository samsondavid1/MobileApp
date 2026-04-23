import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  MovieCreditsResponse,
  MovieDetails,
  MovieSearchResponse,
  PersonDetails,
  PersonMovieCreditsResponse,
} from '../models/tmdb.models';

@Injectable({ providedIn: 'root' })
export class TmdbService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.tmdbBaseUrl;
  private readonly imageBaseUrl = environment.tmdbImageBaseUrl;
  private readonly apiKey = environment.tmdbApiKey;

  getTrendingMovies(): Observable<MovieSearchResponse> {
    return this.get<MovieSearchResponse>('/trending/movie/day');
  }

  searchMovies(query: string): Observable<MovieSearchResponse> {
    return this.get<MovieSearchResponse>('/search/movie', { query });
  }

  getMovieDetails(movieId: number): Observable<MovieDetails> {
    return this.get<MovieDetails>(`/movie/${movieId}`);
  }

  getMovieCredits(movieId: number): Observable<MovieCreditsResponse> {
    return this.get<MovieCreditsResponse>(`/movie/${movieId}/credits`);
  }

  getPersonDetails(personId: number): Observable<PersonDetails> {
    return this.get<PersonDetails>(`/person/${personId}`);
  }

  getPersonMovieCredits(personId: number): Observable<PersonMovieCreditsResponse> {
    return this.get<PersonMovieCreditsResponse>(`/person/${personId}/movie_credits`);
  }

  posterUrl(path: string | null | undefined, size: 'w92' | 'w154' | 'w185' | 'w342' | 'w500' = 'w342'): string {
    return path ? `${this.imageBaseUrl}/${size}${path}` : '';
  }

  profileUrl(path: string | null | undefined, size: 'w185' | 'h632' = 'w185'): string {
    return path ? `${this.imageBaseUrl}/${size}${path}` : '';
  }

  hasValidApiKey(): boolean {
    return !!this.apiKey && this.apiKey !== 'PASTE_YOUR_TMDB_API_KEY_HERE';
  }

  private get<T>(path: string, queryParams: Record<string, string | number> = {}): Observable<T> {
    if (!this.hasValidApiKey()) {
      return throwError(() => new Error('TMDB API key missing. Please add your API key in src/environments/environment.ts'));
    }

    let params = new HttpParams().set('api_key', this.apiKey);

    Object.entries(queryParams).forEach(([key, value]) => {
      params = params.set(key, String(value));
    });

    return this.http.get<T>(`${this.baseUrl}${path}`, { params });
  }
}
