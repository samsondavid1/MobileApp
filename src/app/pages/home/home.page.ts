import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { environment } from '../../../environments/environment';
import { MovieSummary } from '../../models/tmdb.models';
import { TmdbService } from '../../services/tmdb.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
})
export class HomePage implements OnInit {
  private readonly tmdbService = inject(TmdbService);
  private readonly router = inject(Router);

  readonly studentNumber = environment.studentNumber;
  searchText = '';
  pageTitle = "Today's Trending Movies";
  movies: MovieSummary[] = [];
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadTrendingMovies();
  }

  performSearch(): void {
    const query = this.searchText.trim();

    if (!query) {
      this.loadTrendingMovies();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.pageTitle = `${query} Movies`;

    this.tmdbService.searchMovies(query).subscribe({
      next: (response) => {
        this.movies = response.results ?? [];
        this.loading = false;
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Unable to search movies right now.';
        this.movies = [];
        this.loading = false;
      },
    });
  }

  openMovie(movie: MovieSummary): void {
    this.router.navigate(['/movie-details', movie.id], {
      state: { movie },
    });
  }

  openFavourites(): void {
    this.router.navigate(['/favourites']);
  }

  trackByMovieId(_: number, movie: MovieSummary): number {
    return movie.id;
  }

  posterUrl(path: string | null): string {
    return this.tmdbService.posterUrl(path, 'w342');
  }

  private loadTrendingMovies(): void {
    this.loading = true;
    this.errorMessage = '';
    this.pageTitle = "Today's Trending Movies";

    this.tmdbService.getTrendingMovies().subscribe({
      next: (response) => {
        this.movies = response.results ?? [];
        this.loading = false;
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Unable to load trending movies right now.';
        this.movies = [];
        this.loading = false;
      },
    });
  }
}
