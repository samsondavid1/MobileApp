import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { MovieSummary } from '../models/tmdb.models';

@Injectable({ providedIn: 'root' })
export class FavouritesService {
  private readonly storageKey = 'movie-app-favourites';
  private readonly favouritesSubject = new BehaviorSubject<MovieSummary[]>(this.readFromStorage());
  readonly favourites$ = this.favouritesSubject.asObservable();

  getFavourites(): MovieSummary[] {
    return this.favouritesSubject.value;
  }

  isFavourite(movieId: number): boolean {
    return this.getFavourites().some((movie) => movie.id === movieId);
  }

  add(movie: MovieSummary): void {
    if (this.isFavourite(movie.id)) {
      return;
    }

    const updated = [movie, ...this.getFavourites()];
    this.save(updated);
  }

  remove(movieId: number): void {
    const updated = this.getFavourites().filter((movie) => movie.id !== movieId);
    this.save(updated);
  }

  toggle(movie: MovieSummary): void {
    if (this.isFavourite(movie.id)) {
      this.remove(movie.id);
      return;
    }

    this.add(movie);
  }

  private save(movies: MovieSummary[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(movies));
    this.favouritesSubject.next(movies);
  }

  private readFromStorage(): MovieSummary[] {
    const raw = localStorage.getItem(this.storageKey);

    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as MovieSummary[];
    } catch {
      return [];
    }
  }
}
