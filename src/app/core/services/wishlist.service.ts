import { Injectable, signal, computed, effect } from '@angular/core';
import { Team } from '../models/team.model';

// Clé utilisée pour persister la wishlist dans le localStorage
const STORAGE_KEY = 'foot-market-wishlist';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  /**
   * Signal principal stockant la liste des équipes sauvegardées.
   * On initialise depuis le localStorage pour persister entre les sessions.
   */
  private wishlist = signal<Team[]>(this.loadFromStorage());

  /**
   * Signal calculé automatiquement depuis wishlist.
   * Donne accès en lecture seule à la liste depuis les composants.
   */
  readonly teams = this.wishlist.asReadonly();

  /**
   * Compteur réactif : se met à jour automatiquement quand wishlist change.
   * Utilisé par la navbar pour afficher le badge.
   */
  readonly count = computed(() => this.wishlist().length);

  constructor() {
    // Effet qui synchronise automatiquement le signal avec le localStorage
    // Se déclenche à chaque modification de wishlist
    effect(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.wishlist()));
    });
  }

  /** Ajoute une équipe à la wishlist si elle n'y est pas déjà */
  addToWishlist(team: Team): void {
    if (!this.isInWishlist(team.id)) {
      this.wishlist.update((current) => [...current, team]);
    }
  }

  /** Retire une équipe de la wishlist par son ID */
  removeFromWishlist(teamId: number): void {
    this.wishlist.update((current) => current.filter((t) => t.id !== teamId));
  }

  /** Vérifie si une équipe est déjà dans la wishlist */
  isInWishlist(teamId: number): boolean {
    return this.wishlist().some((t) => t.id === teamId);
  }

  /**
   * Met à jour la note personnelle d'une équipe dans la wishlist.
   * Utilisé par le formulaire réactif dans la page de détail.
   */
  updateNote(teamId: number, note: string): void {
    this.wishlist.update((current) =>
      current.map((t) => (t.id === teamId ? { ...t, personalNote: note } : t))
    );
  }

  /** Charge la wishlist depuis le localStorage au démarrage */
  private loadFromStorage(): Team[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as Team[]) : [];
    } catch {
      // Si le localStorage est corrompu, on repart d'une liste vide
      return [];
    }
  }
}
