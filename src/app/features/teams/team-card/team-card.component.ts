import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Team } from '../../../core/models/team.model';
import { WishlistService } from '../../../core/services/wishlist.service';

@Component({
  selector: 'app-team-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './team-card.component.html',
  styleUrl: './team-card.component.css',
})
export class TeamCardComponent {
  // Données reçues depuis le composant parent (teams-list)
  @Input({ required: true }) team!: Team;

  // Événement émis vers le parent quand l'utilisateur clique sur "Wishlist"
  @Output() toggleWishlist = new EventEmitter<Team>();

  protected readonly wishlistService = inject(WishlistService);

  onToggleWishlist(event: Event): void {
    // On stoppe la propagation pour ne pas déclencher le clic sur la carte
    event.preventDefault();
    event.stopPropagation();
    this.toggleWishlist.emit(this.team);
  }
}
