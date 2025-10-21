import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TicketService } from '../services/ticket.service';
import { AssetService } from '../services/asset.service';
import { UserService } from '../services/user.service';


@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent implements OnInit {
  ticketCount = 0;
  assetCount = 0;
  userCount = 0;


  constructor(
    private ticketService: TicketService,
    private assetService: AssetService,
    private userService: UserService

  ) {}

  ngOnInit(): void {
    this.ticketService.getTickets().subscribe({
      next: (tickets) => (this.ticketCount = tickets?.length ?? 0),
      error: (err) => console.error('Error loading ticket count', err)
    });

    this.assetService.getAssets().subscribe({
      next: (assets) => (this.assetCount = assets?.length ?? 0),
      error: (err) => console.error('Error loading asset count', err)
    });

    this.userService.getUsers().subscribe({ next: u => this.userCount = u?.length ?? 0 });

  }
}
