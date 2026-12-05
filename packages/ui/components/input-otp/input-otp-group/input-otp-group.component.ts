import { Component } from '@angular/core';

/**
 * Class CwInputOtpGroup
 * @class CwInputOtpGroup
 *
 * @description
 * A run of adjacent code boxes inside an OTP field. In a full-width field the group keeps its
 * border boundaries while sharing flex space with every other box in the field.
 */
@Component({
  selector: 'cw-input-otp-group',
  host: { class: 'flex items-center group-data-[variant=full-width]/otp:contents' },
  templateUrl: './input-otp-group.component.html',
})
export class CwInputOtpGroup {}
