import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'typeof',
  standalone: true
})
export class TypeofPipe implements PipeTransform {

  transform(value: unknown, type: string): boolean { return typeof value === type; }

}

