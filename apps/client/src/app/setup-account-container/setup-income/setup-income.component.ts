import { CommonModule } from '@angular/common';
import {
    AfterViewChecked,
    ChangeDetectorRef,
    Component,
    inject,
    input,
    OnChanges,
    OnDestroy,
    OnInit,
    output,
    SimpleChanges,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmFormFieldModule } from '@spartan-ng/ui-formfield-helm';
import { HlmInputDirective } from '@spartan-ng/ui-input-helm';
import { BrnSelectImports } from '@spartan-ng/ui-select-brain';
import { HlmSelectImports } from '@spartan-ng/ui-select-helm';
import { REQUIRED_ERROR_MESSAGE } from '../../shared/constants';

import { HlmIconComponent, provideIcons } from '@spartan-ng/ui-icon-helm';
import { lucideDollarSign, lucideInfo } from '@ng-icons/lucide';
import {
    MAX_NUMBER_VALUE,
    AMOUNT_REGEX,
    CURRENCIES,
} from '@centsibly/utils/constants';
import { AccountInfo } from 'utils/schemas/schemas';
import { BudgetService } from '../services/budget/budget.service';
import {
    BrnPopoverComponent,
    BrnPopoverContentDirective,
    BrnPopoverTriggerDirective,
} from '@spartan-ng/ui-popover-brain';
import { HlmPopoverContentDirective } from '@spartan-ng/ui-popover-helm';
import { filter, Subject, takeUntil } from 'rxjs';
import { LocalStorageService } from '../../shared/services/local-storage.service';
import { DeepPartialWithNull } from '../../shared/types';

@Component({
    selector: 'app-setup-income',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        CommonModule,
        HlmFormFieldModule,
        HlmInputDirective,
        BrnSelectImports,
        HlmSelectImports,
        BrnPopoverComponent,
        BrnPopoverContentDirective,
        BrnPopoverTriggerDirective,
        HlmPopoverContentDirective,
        HlmIconComponent,
    ],
    providers: [provideIcons({ lucideDollarSign, lucideInfo })],
    templateUrl: './setup-income.component.html',
    styleUrl: './setup-income.component.scss',
})
export class SetupIncomeComponent implements OnInit, OnChanges, OnDestroy {
    inputData = input<
        DeepPartialWithNull<{
            currency: AccountInfo['currency'];
            income: AccountInfo['income'];
        }>
    >();

    outputtedFormData = output<
        DeepPartialWithNull<{
            currency: AccountInfo['currency'];
            income: AccountInfo['income'];
        }>
    >();

    validityChanged = output<boolean>();

    private destroy$ = new Subject<void>();
    fb = inject(FormBuilder);
    budgetService = inject(BudgetService);
    localStorageService = inject(LocalStorageService);
    changeDetectorRef = inject(ChangeDetectorRef);
    CURRENCIES = CURRENCIES;
    REQUIRED_ERROR_MESSAGE = REQUIRED_ERROR_MESSAGE;
    INCOME_FORM_NAME = this.budgetService.INCOME_FORM_NAME;

    form = this.fb.group({
        currency: [
            this.budgetService.accountBudget.currency,
            [Validators.required],
        ],
        income: [
            this.budgetService.accountBudget.income,
            [
                Validators.required,
                Validators.max(MAX_NUMBER_VALUE),
                Validators.min(1),
                Validators.pattern(AMOUNT_REGEX),
            ],
        ],
    });

    constructor() {}

    ngOnInit(): void {
        this.form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
            const isFormValid = this.form.valid;
            this.validityChanged.emit(isFormValid);
            this.outputtedFormData.emit(this.form.value);
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['inputData'] && changes['inputData'].currentValue) {
            const { currency, income } = this.form.controls;
            const newCurrency = this.inputData()?.currency ?? 'CAD';
            const newIncome = this.inputData()?.income;

            // setup echoes each edit back, and rewriting it would turn "12.0" into "12"
            if (currency.value !== newCurrency) {
                currency.setValue(newCurrency, { emitEvent: false });
            }
            if (income.value !== newIncome) {
                income.setValue(newIncome, { emitEvent: false });
            }
            this.validityChanged.emit(this.form.valid);
        }
    }

    get currencyFormControl() {
        return this.form.get('currency');
    }

    get incomeFormControl() {
        return this.form.get('income');
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
