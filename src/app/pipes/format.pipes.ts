import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, formatKm, formatPrice, monthlyPayment } from '../utils/format';

/** 289000 → "289 000 DT" */
@Pipe({ name: 'prix' })
export class PrixPipe implements PipeTransform {
  transform(value: number | null | undefined, compact = false): string {
    return formatPrice(value ?? 0, compact);
  }
}

/** "2026-02-18" → "18 févr. 2026" (ou format long avec `dateFr:true`) */
@Pipe({ name: 'dateFr' })
export class DateFrPipe implements PipeTransform {
  transform(value: string | null | undefined, long = false): string {
    return formatDate(value ?? '', long);
  }
}

/** 12400 → "12 400 km" */
@Pipe({ name: 'km' })
export class KmPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatKm(value ?? undefined);
  }
}

/** Prix → mensualité indicative (60 mois, 20 % d'apport) */
@Pipe({ name: 'mensualite' })
export class MensualitePipe implements PipeTransform {
  transform(price: number | null | undefined): number {
    return monthlyPayment(price ?? 0);
  }
}

/** Raccourci pour importer tous les pipes d'un coup dans un composant */
export const FORMAT_PIPES = [PrixPipe, DateFrPipe, KmPipe, MensualitePipe] as const;
