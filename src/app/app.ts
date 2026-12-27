import { DecimalPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

interface TipCalculation {
  tipTotal: number;
  grandTotal: number;
  perPerson: number;
}

@Component({
  imports: [ReactiveFormsModule, DecimalPipe],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('tip-spliter');

  protected readonly tipForm = new FormGroup({
    billAmount: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01)],
    }),
    numberOfPeople: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(1)],
    }),
    tipPercentage: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0), Validators.max(100)],
    }),
  });

  private readonly calculation = signal<TipCalculation | null>(null);

  protected readonly cutAmount = computed(() => this.calculation()?.perPerson ?? 0);
  protected readonly tipTotal = computed(() => this.calculation()?.tipTotal ?? 0);
  protected readonly grandTotal = computed(() => this.calculation()?.grandTotal ?? 0);

  protected calculateTip(): void {
    this.tipForm.markAllAsTouched();

    if (this.tipForm.invalid) {
      this.calculation.set(null);
      return;
    }

    const { billAmount, numberOfPeople, tipPercentage } = this.tipForm.getRawValue();
    const bill = Number(billAmount);
    const people = Number(numberOfPeople);
    const tipPercent = Number(tipPercentage);

    if (
      !Number.isFinite(bill) ||
      !Number.isFinite(people) ||
      !Number.isFinite(tipPercent) ||
      bill <= 0 ||
      people < 1 ||
      tipPercent < 0 ||
      tipPercent > 100
    ) {
      this.calculation.set(null);
      return;
    }

    const tipTotal = bill * (tipPercent / 100);
    const grandTotal = bill + tipTotal;
    const perPerson = grandTotal / people;

    this.calculation.set({ tipTotal, grandTotal, perPerson });
  }

  protected resetForm(): void {
    this.tipForm.reset();
    this.calculation.set(null);
  }
}
