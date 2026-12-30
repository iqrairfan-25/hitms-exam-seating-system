const same = (a, b) =>
  Boolean(a?.course) && a.course.toLowerCase() === b?.course?.toLowerCase()
  && a.section.toLowerCase() === b.section.toLowerCase();

export const groupLabel = (g) => (g ? [g.course, g.section].filter(Boolean).join(' / ') : '');

// Rows of four desks with an aisle in the middle. Neighbours are the desk
// partner on the same side of the aisle, and the desks in front and behind.
export function hasConflict(seats, index, groups) {
  const mine = groups[seats[index].studentId];
  const partner = index % 2 === 0 ? index + 1 : index - 1;
  return [partner, index - 4, index + 4].some((i) => same(mine, groups[seats[i]?.studentId]));
}
