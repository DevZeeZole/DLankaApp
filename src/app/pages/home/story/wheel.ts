/** The module that stands in front in the ring of Biz360. The picture turns to it. Say CIRCLE_CHANGED to the window after a change. */
export const wheel = { part: 1 };
/** Middle of a part on the ring. */
export const angleOf = (part: number): number => ((part + 0.5) / 7) * Math.PI * 2;
