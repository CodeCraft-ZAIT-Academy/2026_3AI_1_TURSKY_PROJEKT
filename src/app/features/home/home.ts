
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Layout } from '../layout/layout';

@Component({
  imports: [RouterLink],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  layout = inject(Layout);
}
