import { SERVICES } from '../../../content/catalog';
import { SERVICE_CONTENT } from '../../../content/services';
import { N } from './forms';
import { OBJECTS } from './objects';

describe('objects of the services', () => {
  it('are all built from the same number of blades, whole and in pieces', () => {
    for (const { slug } of SERVICES) for (const name of [slug, ...[0, 1, 2, 3, 4, 5].map((step) => `${slug}-${step}`)]) expect(OBJECTS[name].make().length, name).toBe(N);
  });
  it('have a part for each thing the client receives', () => {
    for (const { slug } of SERVICES) expect(SERVICE_CONTENT[slug].receive.length, slug).toBe(5);
  });
});
