// FAKE sample events. Dates are written as "days from today" so the demo
// always looks current, whenever it is shown.

import type { CategoryId } from './categories'
import type { SceneId } from '../scenes'
import type { CoverStyle, Game } from '../covers'
import type { EventPrize } from '../eventExtras'
import type { AgeTag } from '../ages'

export type EventSeed = {
  id: string
  title: string
  category: CategoryId
  scene?: SceneId // the activity (icon + cover wording); if left out, the category's default is used
  kindName?: string // category "other": the short name the host typed (e.g. "Chess")
  activityName?: string // scene "other": the activity the host typed
  game?: Game // school games get a scoreboard cover
  cover?: CoverStyle // poster style, if not the usual one for the category
  coverVariant?: number // 0–2: the host's pick among the category cover's variants
  placeId: string
  hostId: string
  approverId: string // which org approved it (see community file)
  // when: either "live" (happening right now in every demo) or a day + times
  when: { live: true; minutesIn: number; minutesLeft: number } | { day: number; start: string; end: string }
  grades: AgeTag // who it's for (one age tag per event)
  blurb: string
  going: number // sample "planning to go" count
  checkedIn: number // sample "here now" count, shown only while the event is live (Central time); never above capacity (owner, Dec 18 2026: no live event shows "0 here now")
  capacity?: number // optional attendee limit: shows "12 spots left" / "Full"
  canceled?: import('../hostChanges').Cancel // set when the host canceled it (see useEvents)
  prize?: EventPrize // optional: a prize for every kid who checks in (needs a limit; count covers it, see eventExtras)
}

export const eventSeeds: EventSeed[] = [
  { id: 'hoops-night', scene: 'basketball', title: 'Open Gym: Hoops Night', category: 'open-gym', placeId: 'east-high', hostId: 'dana', approverId: 'parks',
    when: { live: true, minutesIn: 35, minutesLeft: 100 }, grades: 'Grades 6–12', going: 41, checkedIn: 23,
    blurb: 'Pickup basketball, all skill levels. Teams get mixed up every game. Bring water and gym shoes.' },
  { id: 'sticker-lab', capacity: 20, prize: { item: 'sticker sheet', count: 20 }, scene: 'stickers', title: 'Teen Sticker Design Lab', category: 'library', placeId: 'library', hostId: 'priya', approverId: 'library',
    when: { live: true, minutesIn: 20, minutesLeft: 95 }, grades: 'Grades 6–12', going: 18, checkedIn: 11,
    blurb: 'Design your own stickers and print them on the library’s cutter. All supplies provided.' },
  { id: 'family-build', scene: 'blocks', title: 'Family Build Hour', category: 'museum', placeId: 'museum', hostId: 'museum', approverId: 'museum',
    when: { live: true, minutesIn: 15, minutesLeft: 105 }, grades: 'All ages', going: 26, checkedIn: 14,
    blurb: 'Giant foam blocks, marble runs and build challenges. Younger kids come with a parent; teens welcome to help build.' },
  { id: 'girls-bball', scene: 'basketball', game: { team: 'east', vs: 'Verona', home: true, sport: 'Girls basketball' }, title: 'Cardinals Girls Basketball: Home Game', category: 'sports', placeId: 'east-high', hostId: 'spasd-athletics', approverId: 'district',
    when: { day: 0, start: '19:15', end: '21:00' }, grades: 'All ages', going: 96, checkedIn: 27,
    blurb: 'Come cheer on the Cardinals. Student section wears red!' },
  { id: 'game-tourney', capacity: 32, prize: { item: 'arcade token pack', count: 32, sponsor: 'Pixel Plaza Arcade' }, scene: 'controller', title: 'Teen Video Game Tournament', category: 'library', placeId: 'library', hostId: 'priya', approverId: 'library',
    when: { day: 1, start: '16:00', end: '18:00' }, grades: 'Grades 6–12', going: 32, checkedIn: 24,
    blurb: 'Bracket-style racing game tournament on the big screen. Snacks provided.' },
  { id: 'volley-open', scene: 'volleyball', title: 'Open Gym: Volleyball', category: 'open-gym', placeId: 'west-high', hostId: 'parks', approverId: 'parks',
    when: { day: 1, start: '18:00', end: '20:00' }, grades: 'Grades 6–12', going: 22, checkedIn: 14,
    blurb: 'Drop-in volleyball. Nets up, balls provided. Beginners welcome.' },
  { id: 'robotics', capacity: 27, scene: 'robot', title: 'Intro to Robotics Workshop', category: 'workshop', placeId: 'west-high', hostId: 'lee', approverId: 'commed',
    when: { day: 2, start: '16:30', end: '18:00' }, grades: 'Grades 6–8', going: 15, checkedIn: 12,
    blurb: 'Build and code a small robot to run a maze. No experience needed.' },
  { id: 'scavenger', scene: 'trail', title: 'Sheehan Park Trail Scavenger Hunt', category: 'park', placeId: 'sheehan', hostId: 'parks', approverId: 'parks',
    when: { day: 3, start: '13:00', end: '15:00' }, grades: 'All ages', going: 27, checkedIn: 18,
    blurb: 'Grab a clue card and explore the trails. Finish the hunt for a bonus sticker.' },
  { id: 'teen-night-explore', scene: 'clay', title: 'Teen Night at Explore: Clay & Paint', category: 'art', placeId: 'museum', hostId: 'museum', approverId: 'museum',
    when: { day: 3, start: '18:00', end: '20:00' }, grades: 'Grades 6–12', going: 19, checkedIn: 12,
    blurb: 'The museum after hours, just for teens. Make a clay piece and paint it.' },
  { id: 'art-night', capacity: 30, prize: { item: 'free single scoop', count: 30, sponsor: 'Prairie Scoops' }, scene: 'paint', title: 'Teen Art Night: Big Canvas Murals', category: 'art', placeId: 'library', hostId: 'marcus', approverId: 'museum',
    when: { day: 4, start: '17:00', end: '19:00' }, grades: 'Grades 6–12', going: 24, checkedIn: 19,
    blurb: 'Work in small groups on giant canvas panels that get hung up around town.' },
  { id: 'parade', scene: 'parade', title: 'Downtown Community Parade', category: 'parade', placeId: 'downtown', hostId: 'city', approverId: 'city',
    when: { day: 5, start: '10:00', end: '12:00' }, grades: 'All ages', going: 212, checkedIn: 140,
    blurb: 'Floats, school bands, and local clubs down Main Street. Find a spot early!' },
  { id: 'boys-bball', scene: 'basketball', game: { team: 'east', vs: 'Middleton', home: true, sport: 'Boys basketball' }, title: 'Cardinals Boys Basketball: Home Game', category: 'sports', placeId: 'east-high', hostId: 'spasd-athletics', approverId: 'district',
    when: { day: 5, start: '19:00', end: '21:00' }, grades: 'All ages', going: 118, checkedIn: 34,
    blurb: 'Big home game. Student section theme will be posted by the host.' },
  { id: 'first-aid', scene: 'first-aid', title: 'Babysitting & First Aid Basics', category: 'workshop', placeId: 'east-high', hostId: 'lee', approverId: 'commed',
    when: { day: 6, start: '09:00', end: '12:00' }, grades: 'Grades 6–12', going: 12, checkedIn: 9,
    blurb: 'Learn the basics of caring for younger kids and simple first aid. Certificate included.' },
  { id: 'book-pizza', capacity: 20, prize: { item: 'free slice of pizza', count: 20, sponsor: 'Prairie Slice Pizza' }, scene: 'books-pizza', title: 'Book Club + Pizza Night', category: 'library', placeId: 'library', hostId: 'priya', approverId: 'library',
    when: { day: 7, start: '17:30', end: '19:00' }, grades: 'Grades 6–12', going: 14, checkedIn: 11,
    blurb: 'Talk about this month’s pick (or just come for pizza and pick next month’s book).' },
  { id: 'futsal', scene: 'futsal', title: 'Open Gym: Futsal', category: 'open-gym', placeId: 'west-high', hostId: 'dana', approverId: 'parks',
    when: { day: 8, start: '18:00', end: '20:00' }, grades: 'Grades 6–12', going: 29, checkedIn: 17,
    blurb: 'Indoor 5-on-5 soccer. Short games, lots of subs. Indoor shoes only.' },
  { id: 'jv-bball', scene: 'basketball', game: { team: 'west', vs: 'Memorial', home: true, sport: 'JV basketball' }, title: 'Wolves JV Basketball Doubleheader', category: 'sports', placeId: 'west-high', hostId: 'spasd-athletics', approverId: 'district',
    when: { day: 8, start: '17:00', end: '19:30' }, grades: 'All ages', going: 37, checkedIn: 21,
    blurb: 'Two JV games back to back. Free entry for students.' },
  { id: 'cooking', scene: 'cooking', title: 'Cooking Class: Easy Dinners', category: 'workshop', placeId: 'east-high', hostId: 'lee', approverId: 'commed',
    when: { day: 9, start: '16:00', end: '17:30' }, grades: 'Grades 6–12', going: 16, checkedIn: 10,
    blurb: 'Make (and eat) three quick dinners you can cook at home.' },
  { id: 'fun-run', scene: 'running', title: 'Angell Park Fun Run', category: 'park', placeId: 'angell', hostId: 'parks', approverId: 'parks',
    when: { day: 10, start: '09:00', end: '11:00' }, grades: 'All ages', going: 58, checkedIn: 41,
    blurb: 'A 1-mile and 5K loop. Walk, jog or run. Not timed, just for fun.' },
  { id: 'coding-club', scene: 'code', title: 'Teen Coding Club', category: 'library', placeId: 'library', hostId: 'priya', approverId: 'library',
    when: { day: 11, start: '16:00', end: '17:30' }, grades: 'Grades 6–12', going: 13, checkedIn: 8,
    blurb: 'Make a simple game in your browser. Laptops provided.' },
  { id: 'kickball', scene: 'kickball', title: 'Wetmore Park Kickball', category: 'park', placeId: 'wetmore', hostId: 'dana', approverId: 'parks',
    when: { day: 12, start: '15:30', end: '17:00' }, grades: 'Grades 6–12', going: 31, checkedIn: 20,
    blurb: 'Rain, sun or snow, it’s kickball. Teams picked randomly at the start.' },
  { id: 'zine-camp', scene: 'comics', title: 'Art Camp Day: Comics & Zines', category: 'art', placeId: 'museum', hostId: 'marcus', approverId: 'museum',
    when: { day: 13, start: '10:00', end: '14:00' }, grades: 'Grades 6–12', going: 20, checkedIn: 13,
    blurb: 'Draw your own comic and fold it into a mini zine. Lunch provided.' },
  // Events at schools and community buildings (sample)
  { id: 'ms-hoops', scene: 'basketball', title: 'Middle School Open Gym: 3-on-3', category: 'open-gym', placeId: 'prairie-view', hostId: 'dana', approverId: 'parks',
    when: { day: 2, start: '18:00', end: '19:30' }, grades: 'Grades 6–8', going: 27, checkedIn: 16,
    blurb: 'Quick 3-on-3 games just for middle schoolers. New teams every game.' },
  { id: 'robotics-open', scene: 'robot', title: 'Robotics Club Open House', category: 'workshop', placeId: 'central-heights', hostId: 'lee', approverId: 'commed',
    when: { day: 4, start: '16:00', end: '17:30' }, grades: 'Grades 6–8', going: 21, checkedIn: 13,
    blurb: 'Drive the club’s robots, try a build challenge, and see what the team is working on.' },
  { id: 'run-club', scene: 'running', title: 'Learn to Run: 5K Kickoff', category: 'sports', placeId: 'patrick-marsh', hostId: 'spasd-athletics', approverId: 'district',
    when: { day: 6, start: '09:00', end: '10:00' }, grades: 'Grades 6–8', going: 33, checkedIn: 22,
    blurb: 'Easy run-walk on the track to start training for a spring 5K. Any pace is fine.' },
  { id: 'science-night', scene: 'gears', title: 'Family Science Night', category: 'workshop', placeId: 'royal-oaks', hostId: 'lee', approverId: 'commed',
    when: { day: 3, start: '18:00', end: '19:30' }, grades: 'All ages', going: 64, checkedIn: 38,
    blurb: 'Hands-on science stations for families. Teens can help run a station.' },
  { id: 'cookie-night', scene: 'cooking', title: 'Family Cookie Decorating', category: 'workshop', placeId: 'creekside', hostId: 'lee', approverId: 'commed',
    when: { day: 9, start: '17:30', end: '19:00' }, grades: 'All ages', going: 48, checkedIn: 29,
    blurb: 'Decorate (and eat) holiday cookies. Frosting and sprinkles provided.' },
  { id: 'read-buddies', scene: 'books', title: 'Teen Helpers: Read-Aloud Buddies', category: 'library', placeId: 'northside', hostId: 'priya', approverId: 'library',
    when: { day: 5, start: '15:30', end: '16:30' }, grades: 'Grades 6–12', going: 12, checkedIn: 7,
    blurb: 'Read picture books with younger kids after school. A great way to help out.' },
  { id: 'teen-cooking', capacity: 16, scene: 'cooking', title: 'Teen Cooking: Easy Dinners', category: 'workshop', placeId: 'westside-csb', hostId: 'lee', approverId: 'commed',
    when: { day: 7, start: '17:00', end: '18:30' }, grades: 'Grades 6–12', going: 15, checkedIn: 12,
    blurb: 'Cook a simple dinner from start to finish and take the recipe home.' },
  // Elementary (K–5) and family events (sample; owner, Dec 2026)
  { id: 'story-craft', scene: 'books', title: 'Kids’ Story Time & Craft', category: 'library', placeId: 'library', hostId: 'priya', approverId: 'library',
    when: { day: 1, start: '10:30', end: '11:30' }, grades: 'Grades K–5', going: 18, checkedIn: 11,
    blurb: 'Winter stories read aloud, then a snowflake craft to take home. Grown-ups stay nearby.' },
  { id: 'k5-gym-games', scene: 'kickball', title: 'Elementary Gym Games', category: 'sports', placeId: 'royal-oaks', hostId: 'parks', approverId: 'parks',
    when: { day: 4, start: '15:45', end: '16:45' }, grades: 'Grades K–5', going: 22, checkedIn: 15,
    blurb: 'Tag, relays and parachute games after school. Gym shoes please; a parent signs kids out.' },
  { id: 'lego-club', capacity: 24, scene: 'blocks', title: 'K–5 Lego Build Club', category: 'museum', placeId: 'museum', hostId: 'museum', approverId: 'museum',
    when: { day: 6, start: '13:00', end: '14:30' }, grades: 'Grades K–5', going: 17, checkedIn: 13,
    blurb: 'A new build challenge every week. Bricks provided; finished builds go on display.' },
  { id: 'family-trail', scene: 'trail', title: 'Family Winter Lantern Walk', category: 'park', placeId: 'angell', hostId: 'parks', approverId: 'parks',
    when: { day: 8, start: '17:00', end: '18:00' }, grades: 'All ages', going: 45, checkedIn: 26,
    blurb: 'An easy loop lit with lanterns, with hot cocoa at the end. Strollers welcome.' },
]
