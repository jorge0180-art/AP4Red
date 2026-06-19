import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonApp,
  IonRouterOutlet,
  IonHeader,
  IonToolbar,
  IonTitle
} from '@ionic/angular/standalone';

import { NetworkService } from './services/network.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonApp,
    IonRouterOutlet,
    IonHeader,
    IonToolbar,
    IonTitle
  ]
})
export class AppComponent {

  isOnline = true;

  constructor(private networkService: NetworkService) {

    this.networkService.networkStatus$
      .subscribe(status => {

        this.isOnline = status;
      });
  }
}