import { Locator } from './locator';

describe('Locator', () => {
  it('generates a PCL- short code from an unambiguous alphabet', () => {
    const l = Locator.generate();
    expect(l.value).toMatch(/^PCL-[A-HJ-NP-Z2-9]{4}$/); // no I,O,0,1
  });

  it('reconstructs from a stored value', () => {
    expect(Locator.reconstruct('PCL-7Q3X').value).toBe('PCL-7Q3X');
  });
});
