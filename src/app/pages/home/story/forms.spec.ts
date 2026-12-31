import { seal } from './circle';
import { FORMS, N } from './forms';
import { wheel } from './wheel';

describe('shapes of the home page', () => {
  it('are all built from the same number of blades', () => {
    for (const [name, form] of Object.entries(FORMS)) expect(form.make().length, name).toBe(N);
  });
  it('has a seal for every number of answers', () => {
    for (let n = 0; n <= 5; n++) { seal[n - 1] = true; expect(FORMS.seal.make().length, `${n} answers`).toBe(N); }
  });
  it('has an object of the right size for each module', () => {
    for (wheel.part = 0; wheel.part < 7; wheel.part++) expect(FORMS.ring.make().length, `module ${wheel.part}`).toBe(N);
    wheel.part = 1;
  });
});
