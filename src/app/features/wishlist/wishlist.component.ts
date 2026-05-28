import { Component, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist.service';
import { Team } from '../../core/models/team.model';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css',
})
export class WishlistComponent {
  protected readonly wishlistService = inject(WishlistService);

  // Computed signal : total des équipes sauvegardées, recalculé automatiquement
  protected readonly totalClubs = computed(() => this.wishlistService.count());

  onRemove(team: Team): void {
    this.wishlistService.removeFromWishlist(team.id);
  }
}
