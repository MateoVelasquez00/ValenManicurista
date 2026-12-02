import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment';

@Pipe({
  name: 'monedaLocal',
  standalone: true
})
export class MonedaLocalPipe implements PipeTransform {
  private readonly formatter = new Intl.NumberFormat(environment.currencyLocale, {
    style: 'currency',
    currency: environment.currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  transform(value: number): string {
    return this.formatter.format(value);
  }
}