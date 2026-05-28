import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Team, TeamsApiResponse } from '../models/team.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FootballService {
  // On passe par le proxy Angular en dev pour éviter les erreurs CORS
  private readonly apiUrl = '/api';
  private readonly http = inject(HttpClient);

  /**
   * Récupère toutes les équipes de la Premier League.
   * On utilise map() pour extraire uniquement le tableau teams de la réponse.
   */
  getTeams(): Observable<Team[]> {
    return this.http
      .get<TeamsApiResponse>(`${this.apiUrl}/competitions/PL/teams`, {
        headers: { 'X-Auth-Token': environment.footballApiKey },
      })
      .pipe(
        map((response) => response.teams),
        catchError(this.handleError)
      );
  }

  /**
   * Récupère les détails complets d'une équipe par son ID.
   * Utilisé par la page de détail via la route /teams/:id
   */
  getTeamById(id: number): Observable<Team> {
    return this.http
      .get<Team>(`${this.apiUrl}/teams/${id}`, {
        headers: { 'X-Auth-Token': environment.footballApiKey },
      })
      .pipe(catchError(this.handleError));
  }

  /**
   * Gestion centralisée des erreurs HTTP.
   * On distingue les erreurs réseau des erreurs serveur pour un meilleur message.
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let message: string;

    if (error.status === 0) {
      // Erreur côté client ou réseau (pas de connexion, CORS, etc.)
      message = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    } else if (error.status === 403) {
      // Clé API invalide ou quota dépassé
      message = 'Clé API invalide ou quota dépassé. Vérifiez votre token.';
    } else if (error.status === 429) {
      // Football-Data.org limite à 10 requêtes par minute en version gratuite
      message = 'Trop de requêtes. Patientez une minute avant de réessayer.';
    } else {
      message = `Erreur serveur (${error.status}). Réessayez plus tard.`;
    }

    return throwError(() => new Error(message));
  }
}
