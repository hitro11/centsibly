import { TransactionService } from './../services/transaction.service';
import {
    ChangeDetectionStrategy,
    Component,
    inject,
    input,
    OnDestroy,
    OnInit,
    output,
    signal,
    WritableSignal,
} from '@angular/core';
import { Expense } from 'utils/schemas/schemas';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { toTitleCase } from '../../shared/utils';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmButton } from '@spartan-ng/helm/button';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { zodValidator } from '../../shared/validators';
import { TransactionSchema } from '@centsibly/utils/schemas';
import { provideIcons } from '@ng-icons/core';
import { lucideCheckCircle } from '@ng-icons/lucide';
import { catchError, EMPTY, of, Subject, takeUntil, tap, timer } from 'rxjs';
import { HlmSpinner } from '@spartan-ng/helm/spinner';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-add-transaction',
    providers: [provideIcons({ lucideCheckCircle })],
    imports: [
        ReactiveFormsModule,
        HlmSelectImports,
        HlmInput,
        HlmFieldImports,
        HlmLabel,
        HlmButton,
        HlmAlertImports,
        HlmSpinner,
    ],
    templateUrl: './add-transaction.component.html',
    styleUrl: './add-transaction.component.scss',
})
export class AddTransactionComponent implements OnInit, OnDestroy {
    expenses = input.required<Expense[]>();
    transactionSubmitted = output<void>();
    dialogClosed = output<void>();

    fb = inject(FormBuilder);
    transactionService = inject(TransactionService);
    submissionStatus: WritableSignal<
        'none' | 'loading' | 'submitted' | 'submittedWithError'
    > = signal('none');
    private destroy$ = new Subject<void>();

    submissionError = '';
    transactionPosted = false;

    form = this.fb.group({
        type: [
            { value: 'expense', disabled: true },
            [zodValidator(TransactionSchema.shape.type)],
        ],
        category: [null, [zodValidator(TransactionSchema.shape.category)]],
        amount: [null, [zodValidator(TransactionSchema.shape.amount)]],
    });

    ngOnInit(): void {}

    toTitleCase(text: string) {
        return toTitleCase(text);
    }

    onFormFieldBlur(formControl: 'type' | 'category' | 'amount') {
        this.form.controls[formControl].updateValueAndValidity();
    }

    onSubmit() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        let parsedData = null;

        try {
            const formValues = this.form.getRawValue();
            parsedData = TransactionSchema.parse(formValues);
        } catch (err) {
            this.handleValidationError(err);
            return;
        }

        this.submissionStatus.set('loading');

        this.transactionService
            .postTransactions(parsedData)
            .pipe(
                catchError((err) => {
                    this.handleSubmissionError(err);
                    return EMPTY;
                }),
                takeUntil(this.destroy$)
            )
            .subscribe((resp) => {
                if (resp) {
                    this.submissionStatus.set('submitted');
                    this.transactionPosted = true;

                    this.form.reset(
                        {
                            type: 'expense',
                            category: null,
                            amount: null,
                        },
                        {
                            emitEvent: true,
                            onlySelf: true,
                        }
                    );

                    this.form.controls['category'].setErrors(null);
                    this.form.controls['amount'].setErrors(null);

                    timer(2000).subscribe(() => {
                        this.submissionStatus.set('none');
                    });
                }
            });
    }

    private handleValidationError(err: unknown) {
        console.error(err);
    }

    private handleSubmissionError(err: Error) {
        this.submissionStatus.set('submittedWithError');
        this.submissionError = JSON.stringify(err);
        console.error(err);
        // todo: toast notif
    }

    ngOnDestroy(): void {
        this.dialogClosed.emit();

        if (this.transactionPosted) {
            this.transactionSubmitted.emit();
        }

        this.destroy$.next();
        this.destroy$.complete();
    }
}
