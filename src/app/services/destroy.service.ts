import { Injectable, OnDestroy } from '@angular/core';
import { Observable, ReplaySubject } from 'rxjs';

/**
 * @class DestroyService
 * 
 * Service designed to emit an event when it is destroyed, making it useful in scenarios where components or other
 * services need to be notified of its destruction, such as cleaning up subscriptions or other resources.
 */
@Injectable({
  providedIn: 'root'
})
export class DestroyService extends Observable<void> implements OnDestroy {

  private readonly destroySubject$ = new ReplaySubject<void>(1);

  constructor() {
    super((subscriber) => this.destroySubject$.subscribe(subscriber));
  }

  ngOnDestroy(): void {
    this.destroySubject$.next();
    this.destroySubject$.complete();
  }

}
