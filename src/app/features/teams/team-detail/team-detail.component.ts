import { Component, OnInit, inject, DestroyRef, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { switchMap } from 'rxjs/operators';
import { FootballService } from '../../../core/services/football.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { Team } from '../../../core/models/team.model';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, LoadingSpinnerComponent],
  templateUrl: './team-detail.component.html',
  styleUrl: './team-detail.component.css',
})
export class TeamDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly footballService = inject(FootballService);
  protected readonly wishlistService = inject(WishlistService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  protected team = signal<Team | null>(null);
  protected isLoading = signal(true);
  protected errorMessage = signal<string | null>(null);
  protected noteSaved = signal(false);

  // Formulaire réactif pour ajouter une note personnelle à l'équipe
  protected noteForm: FormGroup = this.fb.group({
    note: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
  });

  ngOnInit(): void {
    /**
     * On utilise switchMap pour réagir au changement de paramètre d'URL.
     * Si l'utilisateur navigue de /teams/1 vers /teams/2 sans recharger,
     * switchMap annule la requête précédente et lance la nouvelle.
     */
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          this.isLoading.set(true);
          this.errorMessage.set(null);
          return this.footballService.getTeamById(id);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (team) => {
          this.team.set(team);
          this.isLoading.set(false);
          // Pré-remplit la note si l'équipe est déjà dans la wishlist
          const inWishlist = this.wishlistService.teams().find((t) => t.id === team.id);
          if (inWishlist?.personalNote) {
            this.noteForm.patchValue({ note: inWishlist.personalNote });
          }
        },
        error: (err: Error) => {
          this.errorMessage.set(err.message);
          this.isLoading.set(false);
        },
      });
  }

  onToggleWishlist(): void {
    const team = this.team();
    if (!team) return;
    if (this.wishlistService.isInWishlist(team.id)) {
      this.wishlistService.removeFromWishlist(team.id);
    } else {
      this.wishlistService.addToWishlist(team);
    }
  }

  /** Soumission du formulaire de note : validation côté TS + mise à jour du signal */
  onSaveNote(): void {
    const team = this.team();
    if (!team || this.noteForm.invalid) return;
    const note = this.noteForm.value.note as string;
    // Si l'équipe n'est pas encore en wishlist, on l'ajoute automatiquement
    if (!this.wishlistService.isInWishlist(team.id)) {
      this.wishlistService.addToWishlist(team);
    }
    this.wishlistService.updateNote(team.id, note);
    this.noteSaved.set(true);
    setTimeout(() => this.noteSaved.set(false), 2500);
  }

  /** Accesseur raccourci pour le champ note dans le template */
  get noteControl() {
    return this.noteForm.get('note')!;
  }
}
