import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, MatToolbarModule],
  template: `
    <mat-toolbar color="primary" class="footer">
      <span>&copy; 2024 Field Ops Platform. All rights reserved.</span>
    </mat-toolbar>
  `,
  styles: [`
    .footer {
      margin-top: auto;
      height: 60px;
      font-size: 14px;
    }
  `],
})
export class FooterComponent {}

