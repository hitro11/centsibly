import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonDirective } from '@spartan-ng/ui-button-helm';

@Component({
    selector: 'app-landing-page',
    standalone: true,
    imports: [RouterLink, HlmButtonDirective],
    templateUrl: './landing-page.component.html',
    styleUrl: './landing-page.component.scss',
})
export class LandingPageComponent {
    readonly currentYear = new Date().getFullYear();

    readonly features = [
        {
            title: 'Plan your month',
            description:
                'Set your income and a budget for each expense category.',
        },
        {
            title: 'Track spending',
            description: 'Add transactions and see where each category stands.',
        },
        {
            title: 'See the picture',
            description: 'View your monthly budget at a glance in one chart.',
        },
    ];

    readonly steps = [
        'Enter your income',
        'Set category budgets',
        'Log your spending',
    ];
}
