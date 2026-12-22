// Every piece of English text in the app. This file sets the shape
// (`Messages`) that each other language must match exactly — the typecheck
// fails if a translation is missing or takes different values.
//
// Texts with blanks are functions. Player names and numbers are passed in as
// they are and never inflected, so every language can use them unchanged.

import { createFormatters } from "./formatters";
import { LANGUAGE_LOCALES } from "./language";

const ORDINAL_SUFFIXES = ["th", "st", "nd", "rd"];
const TEEN_START = 11;
const TEEN_END = 13;

/** 1 → "1st", 2 → "2nd", 11 → "11th", 23 → "23rd". */
function ordinal(position: number): string {
  const lastTwoDigits = position % 100;
  const lastDigit = position % 10;
  const isTeen = lastTwoDigits >= TEEN_START && lastTwoDigits <= TEEN_END;
  const suffix = !isTeen && lastDigit < ORDINAL_SUFFIXES.length ? ORDINAL_SUFFIXES[lastDigit] : "th";
  return `${position}${suffix}`;
}

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

const gameCount = (count: number) => `${count} ${plural(count, "game", "games")}`;

export const EN_MESSAGES = {
  appDescription:
    "Track X01 darts games — pick players, enforce official out-rules, and get checkout suggestions.",
  loading: "Loading…",
  languageLabel: "Language",
  themeLabel: "Theme",
  themes: { dark: "Dark theme", light: "Light theme" },
  format: createFormatters(LANGUAGE_LOCALES.en),
  ordinal,

  game: {
    endGame: "End game",
    stopPlayingOn: "Stop & show standings",
    confirmEndGame: "End the game now? The current scores will be lost.",
    confirmStopPlayingOn: "Stop playing on and show the standings as they are? You can undo this.",
    playOnForPlaces: "Play on for places",
    rematch: "Rematch",
    menu: "Menu",
    undo: "↶ Undo",
    checkout: "Checkout",
    alternativesPrefix: "or",
    thisTurn: "this turn",
    last: "Last",
    bust: "Bust",
    legs: "Legs",
    sets: "Sets",
    miss: "Miss",
    double: "Double",
    triple: "Triple",
    outerBull: "25",
    bullseye: "Bull",
    finalStandings: "Final standings",
  },

  events: {
    bust: (name: string, backTo: number) => `${name} bust — back to ${backTo}`,
    legWon: (name: string) => `${name} wins the leg!`,
    setWon: (name: string) => `${name} takes the set!`,
    matchWon: (name: string) => `🏆 ${name} wins!`,
    matchWonPlayOn: (name: string) => `🏆 ${name} wins! Play on for places?`,
    placeDecided: (name: string, place: number) => `${name} finishes ${ordinal(place)}`,
    standingsDecided: "Final standings decided!",
    playingOn: "Playing on for places — keep throwing!",
    toThrow: (name: string) => `${name} to throw`,
  },

  modes: {
    label: "Game mode",
    x01: "X01",
    killer: "Killer",
  },

  killer: {
    rules: "Killer rules",
    variants: { casual: "Casual", strict: "Strict" },
    variantDescriptions: {
      casual:
        "Hit your own number to build up to 5 health and become a killer. Doubles and triples count twice and three times, and damage goes up every 3 rounds.",
      strict:
        "Classic pub Killer: only doubles count. Hit your own double to become a killer, then take lives off everyone else. You stay a killer until you're out.",
    },
    lives: "Lives",
    roundLimit: "Round limit",
    sectorsDrawn: "Each player gets a random number when the game starts.",
    needsPlayers: (min: number, max: number) => `Killer needs ${min}–${max} players`,
    casualSummary: (roundLimit: number) => `Killer · Casual · ${roundLimit} rounds`,
    strictSummary: (lives: number) => `Killer · Strict · ${lives} ${plural(lives, "life", "lives")}`,
    round: (round: number) => `Round ${round}`,
    roundOf: (round: number, roundLimit: number) => `Round ${round}/${roundLimit}`,
    damage: (level: number) => `Damage ×${level}`,
    killerBadge: "Killer",
    out: "Out",
    health: (health: number, max: number) => `${health} of ${max} health`,
    bulletsLeft: (count: number) => (count === 1 ? "1 dart left" : `${count} darts left`),
    aimFor: (target: string) => `Aim for ${target}`,
    aimAtOthers: "Hit anyone else's number",
    events: {
      healed: (name: string, health: number) => `${name} is up to ${health}`,
      becameKiller: (name: string) => `🎯 ${name} is a killer!`,
      hit: (thrower: string, target: string, amount: number) => `${thrower} hits ${target} −${amount}`,
      selfHit: (name: string, amount: number) => `${name} hit their own number −${amount}`,
      lostKiller: (name: string) => `${name} is no longer a killer`,
      knockedOut: (thrower: string, target: string) => `💀 ${thrower} knocks out ${target}`,
      selfKnockedOut: (name: string) => `💀 ${name} knocked themselves out`,
      damageUp: (level: number) => `Damage is now ×${level}`,
      won: (name: string) => `🏆 ${name} wins!`,
      roundLimitReached: "Round limit reached — most health wins",
    },
  },

  formats: {
    singleLeg: "Single leg",
    firstToLegs: (legsToWin: number) => `First to ${legsToWin} ${plural(legsToWin, "leg", "legs")}`,
    sets: (legsPerSet: number, setsToWin: number) =>
      `Sets · ${legsPerSet} legs/set, first to ${setsToWin}`,
  },

  setup: {
    players: "Players",
    addPlayerPlaceholder: "Add a player…",
    add: "Add",
    noPlayers: "No saved players yet",
    removePlayer: (name: string) => `Remove ${name} from roster`,
    throwingOrder: "Throwing order",
    randomize: "🎲 Randomize",
    moveUp: "Move up",
    moveDown: "Move down",
    startingScore: "Starting score",
    customScore: "Custom",
    finishingRule: "Finishing rule",
    outRuleDescriptions: {
      double: "Must finish on a double (the bullseye counts as a double).",
      single: "Finish on any throw that lands exactly on zero.",
      master: "Finish on a double or a triple.",
    },
    matchFormat: "Match format",
    singleLeg: "Single leg",
    firstToLegs: "First to N legs",
    legsAndSets: "Legs & sets",
    legsToWinMatch: "Legs to win the match",
    legsToWinSet: "Legs to win a set",
    setsToWinMatch: "Sets to win the match",
    fewer: (label: string) => `${label}: fewer`,
    more: (label: string) => `${label}: more`,
    selectPlayers: "Select at least one player",
    startGame: (playerCount: number) =>
      `Start game · ${playerCount} ${plural(playerCount, "player", "players")}`,
  },

  stats: {
    openStats: "📊 Stats",
    matchStats: "📊 Match stats",
    title: "Match stats",
    back: "← Back to game",
    atAGlance: "At a glance",
    statColumn: "Stat",
    noDarts: "No darts thrown yet — stats appear after the first full turn.",
    doubles: "Doubles",
    doublesHint: "Darts thrown at each finishing double, and how many went in.",
    favourite: "Favourite",
    hitsOfAttempts: (hits: number, attempts: number) => `${hits} of ${attempts}`,
    hotZones: "Hot zones",
    hotZonesHint: "Where the darts landed — tap an area for its count.",
    boardLabel: "Hot-zone dartboard",
    singleBedsNote: "Inner and outer singles aren't told apart, so they share a colour.",
    fewer: "Fewer",
    more: "More",
    misses: "Misses",
    mostHit: "Most hit",
    hits: (count: number, percentOfDarts: string) =>
      `${count} ${plural(count, "hit", "hits")} (${percentOfDarts} of darts)`,
    darts: (formattedCount: string, count: number) =>
      `${formattedCount} ${plural(count, "dart", "darts")}`,
    groups: {
      scoring: "Scoring",
      finishing: "Finishing",
      legs: "Legs",
      fun: "Fun",
    },
    labels: {
      threeDartAverage: "3-dart average",
      firstNineAverage: "First 9 average",
      scoringAverage: "Scoring average",
      highestTurn: "Highest turn",
      trebles: "Triples",
      bedRate: (bed: string) => `${bed} rate`,
      consistency: "Consistency",
      checkout: "Checkout",
      highestCheckout: "Highest checkout",
      dartsToFinish: "Darts to finish",
      missedFinishes: "Missed finishes",
      busts: "Busts",
      legsWon: "Legs won",
      bestLeg: "Best leg",
      averageLeg: "Average leg",
      legWinsThrowingFirst: "Leg wins throwing first",
      legWinsNotThrowingFirst: "Leg wins not throwing first",
      mostCommonTurn: "Most common turn",
      dartsAtDoubleOne: "Darts at D1",
      misses: "Misses",
    },
    hints: {
      bustsCountAsZero: "Busts count as 0",
      firstThreeTurns: "First three turns of each leg",
      turnsStartedAbove: (score: number) => `Turns started above ${score} left`,
      shareOfAllDarts: "Share of all darts",
      ofDartsInBed: (bed: number) => `Of darts in the ${bed} bed`,
      consistency: (score: number) =>
        `How much full turns swing, above ${score} left — lower is steadier`,
      checkout: "Checkouts ÷ darts thrown with a one-dart finish on",
      dartsToFinish: (score: number) => `From first reaching ${score} or less`,
      missedFinishes: (score: number) => `Scores of ${score} or less you didn't finish from`,
      averageLeg: "Legs you finished",
      stuckOnTwo: "Stuck on 2 left",
    },
    comparison: {
      threeDartAverage: "3-dart avg",
      firstNine: "First 9",
      checkout: "Checkout",
      highFinish: "High finish",
      bestLeg: "Best leg",
    },
  },

  lifetime: {
    openLifetime: "📈 Stats",
    title: "Lifetime stats",
    back: "← Back",
    everyone: "All",
    tabsLabel: "Whose stats",
    basis: (count: number) => `${gameCount(count)} in history`,
    empty:
      "No finished games yet. Lifetime stats add up from the games saved in history.",
    noX01: "No finished X01 games yet — scoring and finishing stats come from those.",
    groups: {
      games: "Games",
      records: "Records",
      players: "Players",
      x01Scoring: "X01 scoring",
      x01Finishing: "X01 finishing",
    },
    labels: {
      games: "Games",
      x01Games: "X01 games",
      killerGames: "Killer games",
      daysPlayed: "Days played",
      firstGame: "First game",
      players: "Players",
      dartsThrown: "Darts thrown",
      wins: "Wins",
      winRate: "Win rate",
      bestGameAverage: "Best game average",
      mostWins: "Most wins",
      player: "Player",
      average: "Avg",
    },
    hints: {
      wins: "Games against at least one other player",
      bestGameAverage: (darts: number) => `Games of ${darts} darts or more`,
    },
  },

  history: {
    openHistory: "📜 History",
    title: "Game history",
    back: "← Back",
    backToHistory: "← Back to history",
    empty:
      "No finished games yet. Games are saved here automatically when the final standings are in.",
    gameCount,
    deleteGame: "Delete game",
    confirmDelete: "Delete this game from history? This can't be undone.",
    winnerAverage: (name: string, average: string) => `${name} averaged ${average}`,
    storageWarning:
      "This device's storage is full or unavailable, so recent history changes won't survive closing the app. Export a backup, then delete old games to make room.",
    backupTitle: "Backup",
    backupHint:
      "History is stored only on this device. Export a copy to keep it safe or move it to another phone; importing adds any games that aren't here yet.",
    exportBackup: "Export",
    importBackup: "Import",
    imported: (addedCount: number) =>
      addedCount === 0
        ? "Nothing new — those games are already here."
        : `Imported ${gameCount(addedCount)}.`,
    importFailed: "That file isn't a darts history backup.",
  },

  settings: {
    openSettings: "⚙️ Settings",
    title: "Settings",
    back: "← Back",
    clearDataTitle: "Clear all data",
    clearDataHint:
      "Deletes everything saved on this device: players, match settings, the game in progress, game history, theme and language. Export a history backup first if you want to keep it.",
    clearData: "Clear all data",
    confirmClearData: "Yes, delete everything",
    cancelClearData: "Cancel",
    clearDataQuestion: "Are you sure? This can't be undone.",
    dataCleared: "All data cleared.",
    clearDataFailed: "Couldn't clear this device's storage. Try again, or clear the site data in your browser settings.",
  },
};

export type Messages = typeof EN_MESSAGES;
