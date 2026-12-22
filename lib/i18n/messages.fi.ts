// Suomenkieliset tekstit. Darts-termit pysyvät englanniksi (double out,
// bust, checkout, T20, Bull…), kuten pelaajat niitä käyttävät.
//
// Nimiä ja lukuja ei taivuteta, joten lauseet on muotoiltu niin, että ne
// toimivat sellaisinaan: "Vuorossa: Anna", "Anna bust · 121 jäljellä".

import { createFormatters } from "./formatters";
import { LANGUAGE_LOCALES } from "./language";
import type { Messages } from "./messages.en";

const ordinal = (position: number) => `${position}.`;

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

const gameCount = (count: number) => `${count} ${plural(count, "peli", "peliä")}`;

export const FI_MESSAGES: Messages = {
  appDescription:
    "Pistelaskuri X01-darts-peleihin — pelaajat, viralliset lopetussäännöt, checkout-ehdotukset ja tilastot.",
  loading: "Ladataan…",
  languageLabel: "Kieli",
  themeLabel: "Teema",
  themes: { dark: "Tumma teema", light: "Vaalea teema" },
  format: createFormatters(LANGUAGE_LOCALES.fi),
  ordinal,

  game: {
    endGame: "Lopeta peli",
    stopPlayingOn: "Lopeta ja näytä sijoitukset",
    confirmEndGame: "Lopetetaanko peli nyt? Nykyiset pisteet menetetään.",
    confirmStopPlayingOn:
      "Lopetetaanko jatkopeli ja näytetään sijoitukset nykytilanteen mukaan? Voit kumota tämän.",
    playOnForPlaces: "Jatka sijoista",
    rematch: "Uusinta",
    menu: "Valikko",
    undo: "↶ Kumoa",
    checkout: "Checkout",
    alternativesPrefix: "tai",
    thisTurn: "tällä vuorolla",
    last: "Edellinen",
    bust: "Bust",
    legs: "Legit",
    sets: "Setit",
    miss: "Ohi",
    double: "Double",
    triple: "Triple",
    outerBull: "25",
    bullseye: "Bull",
    finalStandings: "Lopulliset sijoitukset",
  },

  events: {
    bust: (name, backTo) => `${name} bust · ${backTo} jäljellä`,
    legWon: (name) => `${name} voitti legin!`,
    setWon: (name) => `${name} voitti setin!`,
    matchWon: (name) => `🏆 ${name} voitti!`,
    matchWonPlayOn: (name) => `🏆 ${name} voitti! Jatketaanko sijoista?`,
    placeDecided: (name, place) => `${name}: ${ordinal(place)} sija`,
    standingsDecided: "Lopulliset sijoitukset selvillä!",
    playingOn: "Jatketaan sijoista — heitä lisää!",
    toThrow: (name) => `Vuorossa: ${name}`,
  },

  modes: {
    label: "Pelimuoto",
    x01: "X01",
    killer: "Killer",
  },

  killer: {
    rules: "Killer-säännöt",
    variants: { casual: "Rento", strict: "Tiukka" },
    variantDescriptions: {
      casual:
        "Osu omaan numeroosi kerätäksesi 5 elämää ja tullaksesi killeriksi. Double ja triple kertovat osuman, ja vahinko kasvaa 3 kierroksen välein.",
      strict:
        "Klassinen pubi-Killer: vain doublet lasketaan. Osu omaan doubleesi tullaksesi killeriksi ja vie sitten elämiä muilta. Pysyt killerinä, kunnes putoat.",
    },
    lives: "Elämät",
    roundLimit: "Kierrosraja",
    sectorsDrawn: "Jokainen pelaaja saa satunnaisen numeron pelin alkaessa.",
    needsPlayers: (min, max) => `Killeriin tarvitaan ${min}–${max} pelaajaa`,
    casualSummary: (roundLimit) => `Killer · Rento · ${roundLimit} kierrosta`,
    strictSummary: (lives) => `Killer · Tiukka · ${lives} ${plural(lives, "elämä", "elämää")}`,
    round: (round) => `Kierros ${round}`,
    roundOf: (round, roundLimit) => `Kierros ${round}/${roundLimit}`,
    damage: (level) => `Vahinko ×${level}`,
    killerBadge: "Killer",
    out: "Pudonnut",
    health: (health, max) => `${health}/${max} elämää`,
    bulletsLeft: (count) => (count === 1 ? "1 tikka jäljellä" : `${count} tikkaa jäljellä`),
    aimFor: (target) => `Tähtää: ${target}`,
    aimAtOthers: "Osu muiden numeroihin",
    events: {
      healed: (name, health) => `${name}: ${health} elämää`,
      becameKiller: (name) => `🎯 ${name} on killer!`,
      hit: (thrower, target, amount) => `${thrower} osui: ${target} −${amount}`,
      selfHit: (name, amount) => `${name} osui omaan numeroonsa −${amount}`,
      lostKiller: (name) => `${name} ei ole enää killer`,
      knockedOut: (thrower, target) => `💀 ${thrower} pudotti: ${target}`,
      selfKnockedOut: (name) => `💀 ${name} pudotti itsensä`,
      damageUp: (level) => `Vahinko nyt ×${level}`,
      won: (name) => `🏆 ${name} voitti!`,
      roundLimitReached: "Kierrosraja täynnä — eniten elämiä voittaa",
    },
  },

  formats: {
    singleLeg: "Yksi legi",
    firstToLegs: (legsToWin) => `Voittoon ${legsToWin} ${plural(legsToWin, "legi", "legiä")}`,
    sets: (legsPerSet, setsToWin) =>
      `Setit · ${legsPerSet} ${plural(legsPerSet, "legi", "legiä")}/setti, voittoon ${setsToWin}`,
  },

  setup: {
    players: "Pelaajat",
    addPlayerPlaceholder: "Lisää pelaaja…",
    add: "Lisää",
    noPlayers: "Ei vielä tallennettuja pelaajia",
    removePlayer: (name) => `Poista ${name} pelaajalistalta`,
    throwingOrder: "Heittojärjestys",
    randomize: "🎲 Arvo järjestys",
    moveUp: "Siirrä ylös",
    moveDown: "Siirrä alas",
    startingScore: "Aloituspisteet",
    customScore: "Oma",
    finishingRule: "Lopetussääntö",
    outRuleDescriptions: {
      double: "Peli päätetään doubleen (bullseye lasketaan doubleksi).",
      single: "Mikä tahansa heitto, joka vie pisteet tasan nollaan, päättää pelin.",
      master: "Peli päätetään doubleen tai tripleen.",
    },
    matchFormat: "Ottelumuoto",
    singleLeg: "Yksi legi",
    firstToLegs: "Voittoon N legiä",
    legsAndSets: "Legit ja setit",
    legsToWinMatch: "Legejä ottelun voittoon",
    legsToWinSet: "Legejä setin voittoon",
    setsToWinMatch: "Settejä ottelun voittoon",
    fewer: (label) => `${label}: vähemmän`,
    more: (label) => `${label}: enemmän`,
    selectPlayers: "Valitse vähintään yksi pelaaja",
    startGame: (playerCount) =>
      `Aloita peli · ${playerCount} ${plural(playerCount, "pelaaja", "pelaajaa")}`,
  },

  stats: {
    openStats: "📊 Tilastot",
    matchStats: "📊 Ottelutilastot",
    title: "Ottelutilastot",
    back: "← Takaisin peliin",
    atAGlance: "Yhteenveto",
    statColumn: "Tilasto",
    noDarts: "Ei vielä heitettyjä tikkoja — tilastot näkyvät ensimmäisen täyden vuoron jälkeen.",
    doubles: "Doublet",
    doublesHint: "Tikat kuhunkin lopetusdoubleen ja kuinka moni niistä osui.",
    favourite: "Suosikki",
    hitsOfAttempts: (hits, attempts) => `${hits}/${attempts}`,
    hotZones: "Osumakartta",
    hotZonesHint: "Mihin tikat osuivat — napauta aluetta nähdäksesi määrän.",
    boardLabel: "Darts-taulun osumakartta",
    singleBedsNote: "Sisä- ja ulkosinglejä ei eroteta, joten niillä on sama väri.",
    fewer: "Vähemmän",
    more: "Enemmän",
    misses: "Ohiheitot",
    mostHit: "Eniten osumia",
    hits: (count, percentOfDarts) =>
      `${count} ${plural(count, "osuma", "osumaa")} (${percentOfDarts} tikoista)`,
    darts: (formattedCount, count) => `${formattedCount} ${plural(count, "tikka", "tikkaa")}`,
    groups: {
      scoring: "Pisteet",
      finishing: "Lopetukset",
      legs: "Legit",
      fun: "Hupitilastot",
    },
    labels: {
      threeDartAverage: "3 tikan keskiarvo",
      firstNineAverage: "First 9 -keskiarvo",
      scoringAverage: "Pisteytyskeskiarvo",
      highestTurn: "Paras vuoro",
      trebles: "Triples",
      bedRate: (bed) => `${bed}-osuus`,
      consistency: "Tasaisuus",
      checkout: "Checkout",
      highestCheckout: "Suurin checkout",
      dartsToFinish: "Tikat lopetukseen",
      missedFinishes: "Hukatut lopetukset",
      busts: "Bustit",
      legsWon: "Voitetut legit",
      bestLeg: "Paras legi",
      averageLeg: "Keskimääräinen legi",
      legWinsThrowingFirst: "Legivoitot aloittajana",
      legWinsNotThrowingFirst: "Legivoitot muiden aloittaessa",
      mostCommonTurn: "Yleisin vuoro",
      dartsAtDoubleOne: "Tikat D1:een",
      misses: "Ohiheitot",
    },
    hints: {
      bustsCountAsZero: "Bustit lasketaan nollaksi",
      firstThreeTurns: "Kunkin legin kolme ensimmäistä vuoroa",
      turnsStartedAbove: (score) => `Vuorot, kun jäljellä oli yli ${score}`,
      shareOfAllDarts: "Osuus kaikista tikoista",
      ofDartsInBed: (bed) => `${bed}-sektoriin heitetyistä tikoista`,
      consistency: (score) =>
        `Kuinka paljon täydet vuorot vaihtelevat, kun jäljellä on yli ${score} — pienempi on tasaisempi`,
      checkout: "Checkoutit ÷ tikat, kun yhden tikan lopetus oli mahdollinen",
      dartsToFinish: (score) => `Siitä, kun jäljellä oli ensi kerran ${score} tai alle`,
      missedFinishes: (score) => `Tilanteet (${score} tai alle), joista lopetus jäi tekemättä`,
      averageLeg: "Itse päätetyt legit",
      stuckOnTwo: "Jumissa, 2 jäljellä",
    },
    comparison: {
      threeDartAverage: "3 tikan ka.",
      firstNine: "First 9",
      checkout: "Checkout",
      highFinish: "Suurin lopetus",
      bestLeg: "Paras legi",
    },
  },

  lifetime: {
    openLifetime: "📈 Tilastot",
    title: "Kokonaistilastot",
    back: "← Takaisin",
    everyone: "Kaikki",
    tabsLabel: "Kenen tilastot",
    basis: (count) => `${gameCount(count)} historiassa`,
    empty:
      "Ei vielä päättyneitä pelejä. Kokonaistilastot kertyvät historiaan tallentuneista peleistä.",
    noX01: "Ei vielä päättyneitä X01-pelejä — pisteet ja lopetukset lasketaan niistä.",
    groups: {
      games: "Pelit",
      records: "Ennätykset",
      players: "Pelaajat",
      x01Scoring: "X01 · Pisteet",
      x01Finishing: "X01 · Lopetukset",
    },
    labels: {
      games: "Pelit",
      x01Games: "X01-pelit",
      killerGames: "Killer-pelit",
      daysPlayed: "Pelipäivät",
      firstGame: "Ensimmäinen peli",
      players: "Pelaajat",
      dartsThrown: "Heitetyt tikat",
      wins: "Voitot",
      winRate: "Voitto-%",
      bestGameAverage: "Paras pelin keskiarvo",
      mostWins: "Eniten voittoja",
      player: "Pelaaja",
      average: "Ka.",
    },
    hints: {
      wins: "Pelit, joissa oli vähintään yksi vastustaja",
      bestGameAverage: (darts) => `Pelit, joissa vähintään ${darts} tikkaa`,
    },
  },

  history: {
    openHistory: "📜 Historia",
    title: "Pelihistoria",
    back: "← Takaisin",
    backToHistory: "← Takaisin historiaan",
    empty:
      "Ei vielä päättyneitä pelejä. Pelit tallentuvat tänne automaattisesti, kun lopulliset sijoitukset ovat selvillä.",
    gameCount,
    deleteGame: "Poista peli",
    confirmDelete: "Poistetaanko peli historiasta? Tätä ei voi kumota.",
    winnerAverage: (name, average) => `${name}: keskiarvo ${average}`,
    storageWarning:
      "Laitteen tallennustila on täynnä tai ei käytettävissä, joten viimeisimmät muutokset historiaan eivät säily, kun sovellus suljetaan. Vie varmuuskopio ja poista vanhoja pelejä, jotta tilaa vapautuu.",
    backupTitle: "Varmuuskopio",
    backupHint:
      "Historia tallentuu vain tälle laitteelle. Vie kopio talteen tai siirrä se toiseen puhelimeen; tuonti lisää pelit, joita täällä ei vielä ole.",
    exportBackup: "Vie",
    importBackup: "Tuo",
    imported: (addedCount) =>
      addedCount === 0
        ? "Ei mitään uutta — pelit ovat jo täällä."
        : `Tuotiin ${gameCount(addedCount)}.`,
    importFailed: "Tiedosto ei ole darts-historian varmuuskopio.",
  },

  settings: {
    openSettings: "⚙️ Asetukset",
    title: "Asetukset",
    back: "← Takaisin",
    clearDataTitle: "Tyhjennä kaikki tiedot",
    clearDataHint:
      "Poistaa kaiken tälle laitteelle tallennetun: pelaajat, otteluasetukset, kesken olevan pelin, pelihistorian, teeman ja kielen. Vie historiasta varmuuskopio ensin, jos haluat säilyttää sen.",
    clearData: "Tyhjennä kaikki tiedot",
    confirmClearData: "Kyllä, poista kaikki",
    cancelClearData: "Peruuta",
    clearDataQuestion: "Oletko varma? Tätä ei voi kumota.",
    dataCleared: "Kaikki tiedot tyhjennetty.",
    clearDataFailed: "Laitteen tallennustilaa ei voitu tyhjentää. Yritä uudelleen tai tyhjennä sivuston tiedot selaimen asetuksista.",
  },
};
