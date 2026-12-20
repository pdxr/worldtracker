// "The scale of it" box on the front page: what the world recorded over the past 12 months, versus what WorldTracker pins.
// Refresh when a source publishes newer figures (ACLED Conflict Index each December; ransomware counts monthly).
// est:true marks a figure WorldTracker derived from a source's own numbers (explained in note).
window.STATS = {
 period: "the past 12 months",
 checked: "2026-12-20",
 events: 438000,      // base for the "for every pin" comparison (ACLED events, estimate below)
 items: [
  {n: "438,000+", est: true, label: "political violence and protest events recorded worldwide", note: "ACLED coded more than 1,200 events a day from 1 Dec 2025 to 30 Nov 2026, up 10% on the year before. The total is our estimate from that daily average.", src: "ACLED Conflict Index, Dec 2026"},
  {n: "1 in 6", label: "people on Earth live with conflict nearby", note: "ACLED's estimate of global exposure to conflict over the same 12 months.", src: "ACLED Conflict Index, Dec 2026"},
  {n: "+83%", label: "rise in drone strikes in a year", note: "Drone strikes hit more than a quarter of the world's countries.", src: "ACLED, via Stars and Stripes"},
  {n: "203", label: "sieges and blockades, up from 109", note: "Attacks on ships at sea ran at more than eight times the previous year's rate.", src: "ACLED, via Stars and Stripes"},
  {n: "$7.4bn", label: "in crypto stolen by North Korean state hackers in 2026", note: "83% of the nearly $9bn stolen worldwide to 7 Dec, up 210% on 2025; one heist, Binance in October, took $6.36bn. North Korea denies involvement.", src: "TRM Labs, via Tom's Hardware"},
  {n: "10,977", label: "ransomware victims named on leak sites in 2026", note: "1 Jan to 8 Dec 2026, by 194 active gangs, up from 8,023 in the same period of 2025.", src: "Stingrai, from RansomLook data"},
  {n: "93%", est: true, label: "of claimed ransomware attacks never confirmed by the victim", note: "In November 2026, 1,048 of 1,122 claimed attacks were not acknowledged by the organisation hit. Most cyberattacks are never disclosed at all.", src: "Comparitech, Nov 2026 ransomware roundup"}
 ]
};
