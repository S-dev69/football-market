import { Component, inject, DestroyRef, OnInit, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject } from 'rxjs';
import { FootballService } from '../../../core/services/football.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { Team } from '../../../core/models/team.model';
import { TeamCardComponent } from '../team-card/team-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-teams-list',
  standalone: true,
  imports: [TeamCardComponent, LoadingSpinnerComponent],
  templateUrl: './teams-list.component.html',
  styleUrl: './teams-list.component.css',
})
export class TeamsListComponent implements OnInit {
  private readonly footballService = inject(FootballService);
  private readonly wishlistService = inject(WishlistService);
  // DestroyRef utilisé avec takeUntilDestroyed pour nettoyer les souscriptions
  private readonly destroyRef = inject(DestroyRef);

  protected isLoading = signal(true);
  protected errorMessage = signal<string | null>(null);

  private readonly allTeams = signal<Team[]>([]);
  protected readonly searchTerm = signal('');

  // computed() recalcule automatiquement quand allTeams ou searchTerm changent
  protected readonly filteredTeams = computed(() => {
    const term = this.searchTerm().toLowerCase();
    return term
      ? this.allTeams().filter((t) => t.name.toLowerCase().includes(term))
      : this.allTeams();
  });

  ngOnInit(): void {
    this.loadTeams();
  }

  protected loadTeams(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    // takeUntilDestroyed évite les fuites mémoire si on quitte la page avant la réponse
    this.footballService
      .getTeams()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (teams) => {
          this.allTeams.set(teams);
          this.isLoading.set(false);
        },
        error: (err: Error) => {
          this.errorMessage.set(err.message);
          this.isLoading.set(false);
        },
      });
  }

  /** Déclenché par l'input de recherche */
  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  /** Reçoit l'événement @Output du composant enfant team-card */
  onToggleWishlist(team: Team): void {
    if (this.wishlistService.isInWishlist(team.id)) {
      this.wishlistService.removeFromWishlist(team.id);
    } else {
      this.wishlistService.addToWishlist(team);
    }
  }
}
