import { Component } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    <div class="spinner-wrapper">
      <div class="spinner"></div>
      <p class="spinner-text">Chargement en cours…</p>
    </div>
  `,
  styleUrl: './loading-spinner.component.css',
})
export class LoadingSpinnerComponent {}
