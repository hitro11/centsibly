import {
    ChangeDetectionStrategy,
    Component,
    inject,
    Input,
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-sidenav-menu-item',
    imports: [RouterModule],
    templateUrl: './sidenav-menu-item.component.html',
    styleUrl: './sidenav-menu-item.component.scss',
})
export class SidenavMenuItemComponent {
    @Input() route = '';
    @Input() icon = '';
    @Input() title = '';

    router = inject(Router);

    clicker() {
        console.log(this.router.url);
    }
}
