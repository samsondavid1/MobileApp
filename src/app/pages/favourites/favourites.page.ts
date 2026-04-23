import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { MovieSummary } from '../../models/tmdb.models';
import { FavouritesService } from '../../services/favourites.service';
import { TmdbService } from '../../services/tmdb.service';

@Component({
  selector: 'app-favourites',
  templateUrl: './favourites.page.html',
  styleUrls: ['./favourites.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class FavouritesPage {
  private readonly router = inject(Router);
  private readonly favouritesService = inject(FavouritesService);
  private readonly tmdbService = inject(TmdbService);

  readonly favourites$ = this.favouritesService.favourites$;

  openMovie(movie: MovieSummary): void {
    this.router.navigate(['/movie-details', movie.id], {
      state: { movie },
    });
  }

  openHome(): void {
    this.router.navigate(['/home']);
  }

  removeFavourite(event: Event, movieId: number): void {
    event.stopPropagation();
    this.favouritesService.remove(movieId);
  }

  posterUrl(path: string | null | undefined): string {
    return this.tmdbService.posterUrl(path, 'w342');
  }

  trackMovie(_: number, movie: MovieSummary): number {
    return movie.id;
  }
}
