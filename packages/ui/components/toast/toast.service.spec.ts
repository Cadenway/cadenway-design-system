import { TestBed } from '@angular/core/testing';

import { CwToastService } from './toast.service';
import type { CwToastAction } from './toast.types';

// Without a toaster on the page the service still counts durations down and removes the toasts
// at once when they close; the toaster's own behavior is in `toaster.component.spec.ts`.
describe('CwToastService', () => {
  let service: CwToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(CwToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /**
   * Function titles
   *
   * @description
   * Collects the titles of the toast records currently held by the service.
   *
   * @returns {string[]} Titles in their current display order.
   */
  function titles(): string[] {
    return service.toasts().map((toast) => toast.title);
  }

  it('shows a toast with its tone and closes it after 6 s, as in the mockup', () => {
    const id: string = service.success('Task archived', {
      description: 'CAD-466 · Docker installation guide',
    });

    expect(service.toasts()).toEqual([
      expect.objectContaining({
        id,
        tone: 'success',
        title: 'Task archived',
        description: 'CAD-466 · Docker installation guide',
        state: 'open',
      }),
    ]);
    vi.advanceTimersByTime(5999);
    expect(titles()).toEqual(['Task archived']);
    vi.advanceTimersByTime(1);
    expect(titles()).toEqual([]);
  });

  it('keeps an error and a loading toast until they are closed', () => {
    service.error('Could not save');
    const id: string = service.loading('Exporting 120 tasks…');

    vi.advanceTimersByTime(60_000);
    expect(titles()).toEqual(['Could not save', 'Exporting 120 tasks…']);

    service.dismiss(id);
    expect(titles()).toEqual(['Could not save']);
    service.dismiss();
    expect(titles()).toEqual([]);
  });

  it('honors a duration given to one toast', () => {
    service.show('Link copied', { duration: 1000 });

    vi.advanceTimersByTime(1000);

    expect(titles()).toEqual([]);
  });

  it('turns undo into an “Undo” action', () => {
    const undo: () => void = vi.fn();
    service.success('Task moved to Done', { undo });

    const action: CwToastAction | undefined = service.toasts()[0]?.action;
    expect(action?.label).toBe('Undo');
    action?.run();
    expect(undo).toHaveBeenCalledOnce();
  });

  it('follows a promise in one toast, from loading to success', async () => {
    const id: string = service.promise(Promise.resolve(120), {
      loading: 'Exporting 120 tasks…',
      success: (count) => `Export ready: ${String(count)} tasks`,
      error: 'Export interrupted',
    });
    expect(service.toasts()[0]).toEqual(expect.objectContaining({ id, tone: 'loading' }));

    await vi.advanceTimersByTimeAsync(0);

    expect(service.toasts()).toEqual([
      expect.objectContaining({ id, tone: 'success', title: 'Export ready: 120 tasks' }),
    ]);
    vi.advanceTimersByTime(6000);
    expect(titles()).toEqual([]);
  });

  it('turns a failed promise into an error that stays', async () => {
    service.promise(Promise.reject(new Error('offline')), {
      loading: 'Importing 48 tasks…',
      success: 'Import complete',
      error: 'Import interrupted',
    });

    await vi.advanceTimersByTimeAsync(60_000);

    expect(service.toasts()).toEqual([
      expect.objectContaining({ tone: 'error', title: 'Import interrupted' }),
    ]);
  });

  it('updates a toast in place and restarts its duration on a new tone', () => {
    const id: string = service.loading('Syncing…');
    vi.advanceTimersByTime(10_000);

    service.update(id, { tone: 'info', title: 'Sync resumed' });

    expect(titles()).toEqual(['Sync resumed']);
    vi.advanceTimersByTime(6000);
    expect(titles()).toEqual([]);
  });

  it('keeps the icon a toast names, and drops it when a new tone comes without one', () => {
    const id: string = service.show('Link copied', { icon: 'phosphorLinkSimpleBold' });
    expect(service.toasts()[0]).toEqual(
      expect.objectContaining({ icon: 'phosphorLinkSimpleBold' }),
    );

    service.update(id, { title: 'List link copied' });
    expect(service.toasts()[0]?.icon).toBe('phosphorLinkSimpleBold');

    service.update(id, { icon: 'phosphorCopyBold' });
    expect(service.toasts()[0]?.icon).toBe('phosphorCopyBold');

    service.update(id, { tone: 'error', title: 'Copy failed' });
    expect(service.toasts()[0]).not.toHaveProperty('icon');
  });
});
