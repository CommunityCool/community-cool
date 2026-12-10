// All the points and limits in one place. Change a number here
// and the whole app follows it.

export const rules = {
  basePoints: 50, // every check-in, same for every event
  bonusPer15Min: 10, // extra points for each 15 minutes stayed
  maxStayBonus: 60, // stay bonus stops here (= 90 minutes)
  hostCodeBonus: 25, // optional code shown on the host's screen
  lockInMinutes: 10, // check-in points (and first-arrival prizes) unlock after this long at the event
  followThroughBonus: 10, // checked in to an event you tapped "I'm going" on (no penalty if you don't come)
  dailyMax: 200, // most points a kid can earn in one day
  checkInRadiusMeters: 150, // how close you must be to check in
  hostCodeChangesEverySeconds: 60,
}

// Levels are based on lifetime points (never go down).
export const levels = [
  { name: 'Rookie', minPoints: 0 },
  { name: 'Explorer', minPoints: 150 },
  { name: 'Regular', minPoints: 400 },
  { name: 'Connector', minPoints: 800 },
  { name: 'Trailblazer', minPoints: 1400 },
  { name: 'All-Star', minPoints: 2200 },
  { name: 'Hometown Hero', minPoints: 3200 },
  { name: 'Local Legend', minPoints: 4500 },
]
