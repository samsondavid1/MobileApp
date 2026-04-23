import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { forkJoin, of } from 'rxjs';

import {
  MovieCastMember,
  MovieCrewMember,
  MovieCreditsResponse,
  MovieDetails,
  MovieSummary,
} from '../../models/tmdb.models';
import { FavouritesService } from '../../services/favourites.service';
import { TmdbService } from '../../services/tmdb.service';

@Component({
  selector: 'app-movie-details',
  templateUrl: './movie-details.page.html',
  styleUrls: ['./movie-details.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class MovieDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tmdbService = inject(TmdbService);
  private readonly favouritesService = inject(FavouritesService);

  movieId = 0;
  movie: MovieSummary | MovieDetails | null = null;
  cast: MovieCastMember[] = [];
  crew: MovieCrewMember[] = [];
  loading = true;
  errorMessage = '';
  isFavourite = false;

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.movieId = Number(idParam);
    const stateMovie = history.state?.movie as MovieSummary | undefined;

    if (stateMovie?.id === this.movieId) {
      this.movie = stateMovie;
    }

    this.isFavourite = this.favouritesService.isFavourite(this.movieId);
    this.loadPageData();
  }

  toggleFavourite(): void {
    if (!this.movie) {
      return;
    }

    this.favouritesService.toggle({
      id: this.movie.id,
      title: this.movie.title,
      overview: this.movie.overview,
      poster_path: this.movie.poster_path,
      release_date: this.movie.release_date ?? null,
    });

    this.isFavourite = this.favouritesService.isFavourite(this.movie.id);
  }

  openPerson(personId: number): void {
    this.router.navigate(['/details', personId]);
  }

  openHome(): void {
    this.router.navigate(['/home']);
  }

  openFavourites(): void {
    this.router.navigate(['/favourites']);
  }

  posterUrl(path: string | null | undefined): string {
    return this.tmdbService.posterUrl(path, 'w342');
  }

  profileUrl(path: string | null | undefined): string {
    return this.tmdbService.profileUrl(path, 'w185');
  }

  trackCast(_: number, person: MovieCastMember): number {
    return person.id;
  }

  trackCrew(_: number, person: MovieCrewMember): number {
    return person.id;
  }

  private loadPageData(): void {
    this.loading = true;
    this.errorMessage = '';

    const movieRequest = this.movie
      ? of(this.movie)
      : this.tmdbService.getMovieDetails(this.movieId);

    forkJoin({
      movie: movieRequest,
      credits: this.tmdbService.getMovieCredits(this.movieId),
    }).subscribe({
      next: ({ movie, credits }: { movie: MovieSummary | MovieDetails; credits: MovieCreditsResponse }) => {
        this.movie = movie;
        this.cast = credits.cast ?? [];
        this.crew = credits.crew ?? [];
        this.loading = false;
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Unable to load movie details.';
        this.loading = false;
      },
    });
  }
}
