import { Injectable } from '@angular/core';
import { library, dom } from '@fortawesome/fontawesome-svg-core';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fab } from '@fortawesome/free-brands-svg-icons';

@Injectable({
  providedIn: 'root'
})
export class FontawesomeService {

  constructor() {
    // Add all icons to the library
    library.add(fas, far, fab);
    // Automatically find <i> tags and replace them with SVGs
    dom.watch();
  }

}
