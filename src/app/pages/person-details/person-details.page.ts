import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { forkJoin } from 'rxjs';

import { PersonDetails, PersonMovieCredit } from '../../models/tmdb.models';
import { TmdbService } from '../../services/tmdb.service';

@Component({
  selector: 'app-person-details',
  templateUrl: './person-details.page.html',
  styleUrls: ['./person-details.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, DatePipe],
})
export class PersonDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tmdbService = inject(TmdbService);

  personId = 0;
  person: PersonDetails | null = null;
  otherMovies: PersonMovieCredit[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.personId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadPersonData();
  }

  openMovie(movie: PersonMovieCredit): void {
    this.router.navigate(['/movie-details', movie.id], {
      state: {
        movie: {
          id: movie.id,
          title: movie.title,
          overview: '',
          poster_path: movie.poster_path,
          release_date: movie.release_date ?? null,
        },
      },
    });
  }

  openHome(): void {
    this.router.navigate(['/home']);
  }

  openFavourites(): void {
    this.router.navigate(['/favourites']);
  }

  profileUrl(path: string | null | undefined): string {
    return this.tmdbService.profileUrl(path, 'h632');
  }

  posterUrl(path: string | null | undefined): string {
    return this.tmdbService.posterUrl(path, 'w154');
  }

  hasAka(): boolean {
    return !!this.person?.also_known_as?.length;
  }

  trackMovie(_: number, movie: PersonMovieCredit): number {
    return movie.id;
  }

  private loadPersonData(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      person: this.tmdbService.getPersonDetails(this.personId),
      credits: this.tmdbService.getPersonMovieCredits(this.personId),
    }).subscribe({
      next: ({ person, credits }) => {
        this.person = person;
        const combined = [...(credits.cast ?? []), ...(credits.crew ?? [])];
        const uniqueMovies = new Map<number, PersonMovieCredit>();

        combined.forEach((movie) => {
          if (!uniqueMovies.has(movie.id)) {
            uniqueMovies.set(movie.id, movie);
          }
        });

        this.otherMovies = [...uniqueMovies.values()].sort((a, b) =>
          (b.release_date || '').localeCompare(a.release_date || ''),
        );
        this.loading = false;
      },
      error: (error: Error) => {
        this.errorMessage = error.message || 'Unable to load person details.';
        this.loading = false;
      },
    });
  }
}
