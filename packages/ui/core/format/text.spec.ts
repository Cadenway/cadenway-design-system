import { ɵfold } from './text';

describe('ɵfold', () => {
  it('drops accents and case', () => {
    expect(ɵfold('Naïve Café')).toBe(ɵfold('naive cafe'));
    expect(ɵfold('Ångström Zoë')).toBe('angstrom zoe');
  });
});
