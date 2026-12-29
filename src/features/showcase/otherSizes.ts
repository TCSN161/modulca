/**
 * Home page, "Vezi și alte mărimi": for each group, one picture of every other
 * size, smallest first. Lively scenes, and not the picture the group itself
 * opens with. The files are listed in galleries.ts.
 */
export interface OtherSize { slug: string; file: string; scene: string }

const pic = (slug: string, file: string, scene = file): OtherSize => ({ slug, file, scene });

export const OTHER_SIZES: Record<number, OtherSize[]> = {
  1: [pic("sauna", "autumn"), pic("two-terrace", "day"), pic("three-terrace", "autumn"), pic("l-house", "a-sunset", "sunset")],
  2: [pic("garden-office", "life-friends", "evening"), pic("two-terrace", "evening"), pic("three-terrace", "autumn"), pic("l-house", "a-balloons", "balloons")],
  3: [pic("gazebo", "evening"), pic("guest-room", "autumn"), pic("three-terrace", "evening"), pic("l-house", "a-evening", "evening")],
  4: [pic("summer-kitchen", "evening"), pic("sauna", "autumn"), pic("two-terrace", "evening"), pic("l-house", "a-day", "friends")],
  5: [pic("gazebo", "family"), pic("sauna", "day"), pic("two-terrace", "evening"), pic("three-terrace", "autumn")],
};
