import { Component } from '@angular/core';

/**
 * Class CwAlertDescription
 * @class CwAlertDescription
 *
 * @description
 * Presents alert guidance in muted text, in every tone: a destructive alert is neutral, only its
 * icon is red (mockup `Bureau.dc.html`, the sign-in failure).
 */
@Component({
  selector: 'cw-alert-description',
  host: {
    class: 'block leading-5 text-muted-foreground',
  },
  templateUrl: './alert-description.component.html',
})
export class CwAlertDescription {}
