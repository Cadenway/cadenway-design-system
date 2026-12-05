import { Component } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { phosphorMinusBold } from '@ng-icons/phosphor-icons/bold';

/**
 * Class CwInputOtpSeparator
 * @class CwInputOtpSeparator
 *
 * @description
 * Separator shown between groups of OTP boxes, with its own spacing in a full-width field so
 * the adjacent boxes stay joined.
 */
@Component({
  selector: 'cw-input-otp-separator',
  imports: [NgIcon],
  providers: [provideIcons({ phosphorMinusBold })],
  host: {
    role: 'separator',
    class:
      'flex text-muted-foreground group-data-[variant=full-width]/otp:mx-2 group-data-[variant=full-width]/otp:shrink-0',
  },
  templateUrl: './input-otp-separator.component.html',
})
export class CwInputOtpSeparator {}
