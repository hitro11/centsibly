import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    inject,
    OnInit,
} from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidenavMenuItemComponent } from './sidenav-menu-item/sidenav-menu-item.component';
import { SidenavCommunityItemComponent } from './sidenav-community-item/sidenav-community-item.component';
import { ProfileService } from '../../services/profile/profile.service';
import { firstValueFrom, Observable } from 'rxjs';
import { AuthenticationService } from '../../../auth/services/authentication.service';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-sidenav',
    imports: [
        RouterOutlet,
        HeaderComponent,
        RouterModule,
        SidenavMenuItemComponent,
        SidenavCommunityItemComponent,
    ],
    templateUrl: './sidenav.component.html',
    styleUrl: './sidenav.component.scss',
})
export class SidenavComponent implements OnInit {
    profileService = inject(ProfileService);
    authService = inject(AuthenticationService);
    // subreddits$: Observable<Subreddit[]>;
    subreddits: any = [];
    isUserLoggedIn = this.authService.isUserLoggedIn;

    // constructor() {
    //   this.subreddits$ = this.profileService.getUserSubscribedSubreddits();
    // }

    constructor() {
        effect(async () => {
            if (this.isUserLoggedIn()) {
                try {
                    // this.subreddits = await firstValueFrom(
                    //   this.profileService.getUserSubscribedSubreddits()
                    // );
                    // this.sortSubreddits();
                } catch (error) {
                    console.error(
                        'could not get user subreddits since: ',
                        error
                    );
                }
            }
        });
    }

    async ngOnInit(): Promise<void> {}
}
