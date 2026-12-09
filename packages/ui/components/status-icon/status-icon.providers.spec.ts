import { TestBed } from '@angular/core/testing';

import { injectCwStatusLabels, provideCwStatusLabels } from './status-icon.providers';

describe('provideCwStatusLabels', () => {
  it('keeps the English words when nothing is provided', () => {
    expect(TestBed.runInInjectionContext(injectCwStatusLabels).progress).toBe('In progress');
  });

  it('replaces the words read by injectCwStatusLabels, keeping the others', () => {
    TestBed.configureTestingModule({
      providers: [provideCwStatusLabels({ progress: 'Ongoing', done: 'Finished' })],
    });

    expect(TestBed.runInInjectionContext(injectCwStatusLabels)).toMatchObject({
      progress: 'Ongoing',
      done: 'Finished',
      todo: 'To do',
    });
  });
});
