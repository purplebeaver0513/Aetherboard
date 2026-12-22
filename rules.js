/* Aetherboard V9 shared game rules. Original, configurable playtest values.
 * Plain script in browsers, side-effect ES module on Node. No dependencies.
 * The same seed produces the same arena and bans on every device. */
(function (root) {
  "use strict";
  const DATA = {
  "units": {
    "cinderCub": {
      "name": "Cinder Cub",
      "icon": "🔥",
      "cost": 1,
      "element": "Fire",
      "role": "Striker",
      "hp": 520,
      "attack": 58,
      "armor": 13,
      "range": 1,
      "attackSpeed": 0.92,
      "manaMax": 70,
      "ability": "Flare Pounce",
      "abilityKey": "flareBurst",
      "abilityText": "Pounces on its target, damaging nearby enemies and leaving them burning.",
      "colors": [
        "#ff8a57",
        "#7d2b31"
      ]
    },
    "thornling": {
      "name": "Thornling",
      "icon": "🌿",
      "cost": 1,
      "element": "Nature",
      "role": "Vanguard",
      "hp": 690,
      "attack": 43,
      "armor": 27,
      "range": 1,
      "attackSpeed": 0.72,
      "manaMax": 65,
      "ability": "Bark Barrier",
      "abilityKey": "barkBarrier",
      "abilityText": "Wraps itself in living bark, gaining a large shield and restoring health.",
      "colors": [
        "#64ca7b",
        "#265a3b"
      ]
    },
    "ripplefin": {
      "name": "Ripplefin",
      "icon": "💧",
      "cost": 1,
      "element": "Water",
      "role": "Mystic",
      "hp": 470,
      "attack": 46,
      "armor": 10,
      "range": 3,
      "attackSpeed": 0.82,
      "manaMax": 60,
      "ability": "Tidal Mend",
      "abilityKey": "tidalMend",
      "abilityText": "Sends a healing current to the ally with the lowest health.",
      "colors": [
        "#55c7ef",
        "#27518b"
      ]
    },
    "sparkit": {
      "name": "Sparkit",
      "icon": "⚡",
      "cost": 1,
      "element": "Electric",
      "role": "Ranger",
      "hp": 445,
      "attack": 50,
      "armor": 9,
      "range": 3,
      "attackSpeed": 1.06,
      "manaMax": 75,
      "ability": "Chain Flash",
      "abilityKey": "chainSpark",
      "abilityText": "Fires lightning that jumps between up to three enemies.",
      "colors": [
        "#ffe46b",
        "#8a6f22"
      ]
    },
    "snowpuff": {
      "name": "Snowpuff",
      "icon": "☃️",
      "cost": 1,
      "element": "Ice",
      "role": "Mystic",
      "hp": 455,
      "attack": 44,
      "armor": 12,
      "range": 3,
      "attackSpeed": 0.8,
      "manaMax": 62,
      "ability": "Winter Wish",
      "abilityKey": "snowBlessing",
      "abilityText": "Heals injured allies and freezes the closest enemy for a moment.",
      "colors": [
        "#d9f6ff",
        "#6177a8"
      ]
    },
    "gloomimp": {
      "name": "Gloomimp",
      "icon": "👿",
      "cost": 1,
      "element": "Shadow",
      "role": "Striker",
      "hp": 505,
      "attack": 61,
      "armor": 11,
      "range": 2,
      "attackSpeed": 0.91,
      "manaMax": 68,
      "ability": "Dread Bolt",
      "abilityKey": "gloomBolt",
      "abilityText": "Blasts the weakest enemy, dealing extra damage when it is below half health.",
      "colors": [
        "#9062bb",
        "#2a173c"
      ]
    },
    "glimmerbug": {
      "name": "Glimmerbug",
      "icon": "✨",
      "cost": 1,
      "element": "Light",
      "role": "Mystic",
      "hp": 465,
      "attack": 42,
      "armor": 11,
      "range": 3,
      "attackSpeed": 0.86,
      "manaMax": 58,
      "ability": "Guiding Glow",
      "abilityKey": "sparkleWard",
      "abilityText": "Shields the most injured ally and gives it a burst of mana.",
      "colors": [
        "#fff0a8",
        "#a16f8f"
      ]
    },
    "runelet": {
      "name": "Runelet",
      "icon": "🔹",
      "cost": 1,
      "element": "Arcane",
      "role": "Mystic",
      "hp": 450,
      "attack": 48,
      "armor": 10,
      "range": 3,
      "attackSpeed": 0.84,
      "manaMax": 60,
      "ability": "Rune Nova",
      "abilityKey": "runeNova",
      "abilityText": "Detonates a rune around its target, damaging nearby enemies.",
      "colors": [
        "#9cc9ff",
        "#5545a0"
      ]
    },
    "frosthorn": {
      "name": "Frosthorn",
      "icon": "❄️",
      "cost": 2,
      "element": "Ice",
      "role": "Vanguard",
      "hp": 790,
      "attack": 61,
      "armor": 33,
      "range": 1,
      "attackSpeed": 0.68,
      "manaMax": 80,
      "ability": "Glacial Ram",
      "abilityKey": "glacialRam",
      "abilityText": "Crashes into its target, dealing damage and stunning it.",
      "colors": [
        "#bfe8ff",
        "#4779a7"
      ]
    },
    "duskmoth": {
      "name": "Duskmoth",
      "icon": "🌙",
      "cost": 2,
      "element": "Shadow",
      "role": "Assassin",
      "hp": 520,
      "attack": 78,
      "armor": 12,
      "range": 1,
      "attackSpeed": 1.04,
      "manaMax": 65,
      "ability": "Shadow Dive",
      "abilityKey": "shadowDive",
      "abilityText": "Warps beside the weakest enemy and strikes with increased critical power.",
      "colors": [
        "#9b74dc",
        "#34234e"
      ]
    },
    "magmole": {
      "name": "Magmole",
      "icon": "🌋",
      "cost": 2,
      "element": "Fire",
      "role": "Vanguard",
      "hp": 820,
      "attack": 57,
      "armor": 30,
      "range": 1,
      "attackSpeed": 0.71,
      "manaMax": 85,
      "ability": "Magma Pulse",
      "abilityKey": "magmaPulse",
      "abilityText": "Erupts, scorching every enemy standing close by.",
      "colors": [
        "#ff714f",
        "#6f2520"
      ]
    },
    "shellsprout": {
      "name": "Shellsprout",
      "icon": "🐢",
      "cost": 2,
      "element": "Water",
      "role": "Vanguard",
      "hp": 850,
      "attack": 52,
      "armor": 35,
      "range": 1,
      "attackSpeed": 0.66,
      "manaMax": 78,
      "ability": "Tide Shell",
      "abilityKey": "shellWard",
      "abilityText": "Protects the two weakest allies with watery shields and a small heal.",
      "colors": [
        "#79d4d4",
        "#2f5f72"
      ]
    },
    "mosskit": {
      "name": "Mosskit",
      "icon": "🐈",
      "cost": 2,
      "element": "Nature",
      "role": "Assassin",
      "hp": 540,
      "attack": 82,
      "armor": 13,
      "range": 1,
      "attackSpeed": 1.08,
      "manaMax": 70,
      "ability": "Vine Ambush",
      "abilityKey": "vineAmbush",
      "abilityText": "Leaps to the weakest enemy, strikes it, and heals from the damage dealt.",
      "colors": [
        "#7fd275",
        "#2d6044"
      ]
    },
    "zapfin": {
      "name": "Zapfin",
      "icon": "🐟",
      "cost": 2,
      "element": "Electric",
      "role": "Assassin",
      "hp": 515,
      "attack": 76,
      "armor": 12,
      "range": 1,
      "attackSpeed": 1.12,
      "manaMax": 72,
      "ability": "Static Dash",
      "abilityKey": "staticDash",
      "abilityText": "Dashes to a weak enemy and arcs lightning to a second target.",
      "colors": [
        "#f9e55e",
        "#476ca4"
      ]
    },
    "prismtail": {
      "name": "Prismtail",
      "icon": "🦚",
      "cost": 2,
      "element": "Light",
      "role": "Ranger",
      "hp": 535,
      "attack": 73,
      "armor": 13,
      "range": 4,
      "attackSpeed": 0.95,
      "manaMax": 78,
      "ability": "Prism Volley",
      "abilityKey": "prismVolley",
      "abilityText": "Fires radiant feathers at three enemies and shields itself.",
      "colors": [
        "#ffe69d",
        "#8e67bd"
      ]
    },
    "runebear": {
      "name": "Runebear",
      "icon": "🐻",
      "cost": 2,
      "element": "Arcane",
      "role": "Vanguard",
      "hp": 825,
      "attack": 58,
      "armor": 31,
      "range": 1,
      "attackSpeed": 0.69,
      "manaMax": 84,
      "ability": "Arcane Bulwark",
      "abilityKey": "arcaneBulwark",
      "abilityText": "Shields the whole team and grants a little mana to nearby allies.",
      "colors": [
        "#9b9cff",
        "#443c7a"
      ]
    },
    "ashwing": {
      "name": "Ashwing",
      "icon": "🦅",
      "cost": 2,
      "element": "Fire",
      "role": "Ranger",
      "hp": 545,
      "attack": 79,
      "armor": 14,
      "range": 4,
      "attackSpeed": 0.96,
      "manaMax": 78,
      "ability": "Cinder Volley",
      "abilityKey": "fireVolley",
      "abilityText": "Rains burning feathers onto up to three enemies.",
      "colors": [
        "#ffab69",
        "#803b3c"
      ]
    },
    "bloombeak": {
      "name": "Bloombeak",
      "icon": "🌸",
      "cost": 3,
      "element": "Nature",
      "role": "Mystic",
      "hp": 620,
      "attack": 57,
      "armor": 17,
      "range": 3,
      "attackSpeed": 0.83,
      "manaMax": 80,
      "ability": "Verdant Song",
      "abilityKey": "verdantSong",
      "abilityText": "Heals the whole team and grants a brief regeneration effect.",
      "colors": [
        "#f5a7d1",
        "#477f55"
      ]
    },
    "tideclaw": {
      "name": "Tideclaw",
      "icon": "🦀",
      "cost": 3,
      "element": "Water",
      "role": "Striker",
      "hp": 760,
      "attack": 88,
      "armor": 24,
      "range": 1,
      "attackSpeed": 0.86,
      "manaMax": 88,
      "ability": "Riptide Crash",
      "abilityKey": "tidalCrash",
      "abilityText": "Smashes a cluster of enemies and heals itself for part of the damage.",
      "colors": [
        "#5fcbd8",
        "#315986"
      ]
    },
    "rootfox": {
      "name": "Rootfox",
      "icon": "🦊",
      "cost": 3,
      "element": "Nature",
      "role": "Ranger",
      "hp": 610,
      "attack": 91,
      "armor": 16,
      "range": 4,
      "attackSpeed": 0.93,
      "manaMax": 84,
      "ability": "Thorn Volley",
      "abilityKey": "thornVolley",
      "abilityText": "Fires thorns into three enemies, slowing each one.",
      "colors": [
        "#88d47a",
        "#705235"
      ]
    },
    "arcwhale": {
      "name": "Arcwhale",
      "icon": "🐋",
      "cost": 3,
      "element": "Electric",
      "role": "Mystic",
      "hp": 715,
      "attack": 70,
      "armor": 22,
      "range": 3,
      "attackSpeed": 0.78,
      "manaMax": 86,
      "ability": "Arc Surge",
      "abilityKey": "arcSurge",
      "abilityText": "Sends a powerful surge through up to four enemies.",
      "colors": [
        "#ffe574",
        "#4d5d9d"
      ]
    },
    "coralSage": {
      "name": "Coral Sage",
      "icon": "🪸",
      "cost": 4,
      "element": "Water",
      "role": "Mystic",
      "hp": 700,
      "attack": 70,
      "armor": 21,
      "range": 4,
      "attackSpeed": 0.78,
      "manaMax": 80,
      "ability": "Coral Ward",
      "abilityKey": "coralWard",
      "abilityText": "Protects the two most injured allies with shimmering shields.",
      "colors": [
        "#ff9c9c",
        "#356e92"
      ]
    },
    "glacielle": {
      "name": "Glacielle",
      "icon": "🧊",
      "cost": 4,
      "element": "Ice",
      "role": "Ranger",
      "hp": 650,
      "attack": 103,
      "armor": 18,
      "range": 5,
      "attackSpeed": 0.88,
      "manaMax": 90,
      "ability": "Ice Lance",
      "abilityKey": "iceLance",
      "abilityText": "Launches a piercing lance through the three nearest enemies.",
      "colors": [
        "#a8edff",
        "#4557a5"
      ]
    },
    "shadeclaw": {
      "name": "Shadeclaw",
      "icon": "🐾",
      "cost": 4,
      "element": "Shadow",
      "role": "Assassin",
      "hp": 690,
      "attack": 116,
      "armor": 18,
      "range": 1,
      "attackSpeed": 1.1,
      "manaMax": 85,
      "ability": "Eclipse Cut",
      "abilityKey": "eclipseCut",
      "abilityText": "Executes the weakest enemy; the strike becomes stronger below 35% health.",
      "colors": [
        "#8059ba",
        "#211d3f"
      ]
    },
    "solara": {
      "name": "Solara",
      "icon": "☀️",
      "cost": 4,
      "element": "Light",
      "role": "Mystic",
      "hp": 760,
      "attack": 82,
      "armor": 24,
      "range": 4,
      "attackSpeed": 0.81,
      "manaMax": 100,
      "ability": "Sunrise Chorus",
      "abilityKey": "sunrise",
      "abilityText": "Heals and shields every ally with a wave of warm light.",
      "colors": [
        "#ffd66b",
        "#a55c43"
      ]
    },
    "voidseer": {
      "name": "Voidseer",
      "icon": "🔮",
      "cost": 4,
      "element": "Shadow",
      "role": "Mystic",
      "hp": 690,
      "attack": 88,
      "armor": 19,
      "range": 4,
      "attackSpeed": 0.82,
      "manaMax": 92,
      "ability": "Void Pulse",
      "abilityKey": "voidPulse",
      "abilityText": "Drains life from every enemy near its target and heals itself.",
      "colors": [
        "#a36ed0",
        "#251738"
      ]
    },
    "starmage": {
      "name": "Starmage",
      "icon": "🌠",
      "cost": 4,
      "element": "Arcane",
      "role": "Ranger",
      "hp": 670,
      "attack": 101,
      "armor": 18,
      "range": 5,
      "attackSpeed": 0.87,
      "manaMax": 95,
      "ability": "Starfall",
      "abilityKey": "starfall",
      "abilityText": "Calls down four stars on the most dangerous enemies.",
      "colors": [
        "#b4b8ff",
        "#5a3d91"
      ]
    },
    "voltDrake": {
      "name": "Volt Drake",
      "icon": "🐉",
      "cost": 5,
      "element": "Electric",
      "role": "Ranger",
      "hp": 850,
      "attack": 124,
      "armor": 23,
      "range": 4,
      "attackSpeed": 1.04,
      "manaMax": 95,
      "ability": "Thunder Arc",
      "abilityKey": "thunderArc",
      "abilityText": "Calls down repeated lightning on the most crowded enemy area.",
      "colors": [
        "#ffe567",
        "#6251ad"
      ]
    },
    "emberWyrm": {
      "name": "Ember Wyrm",
      "icon": "🐲",
      "cost": 5,
      "element": "Fire",
      "role": "Striker",
      "hp": 960,
      "attack": 132,
      "armor": 28,
      "range": 3,
      "attackSpeed": 0.9,
      "manaMax": 100,
      "ability": "Meteor Breath",
      "abilityKey": "meteorBreath",
      "abilityText": "Breathes fire over a wide area, dealing heavy damage and burning enemies.",
      "colors": [
        "#ff7657",
        "#72244e"
      ]
    },
    "blizzardOwl": {
      "name": "Blizzard Owl",
      "icon": "🦉",
      "cost": 5,
      "element": "Ice",
      "role": "Mystic",
      "hp": 820,
      "attack": 98,
      "armor": 25,
      "range": 5,
      "attackSpeed": 0.84,
      "manaMax": 105,
      "ability": "Whiteout",
      "abilityKey": "blizzard",
      "abilityText": "Blankets the whole enemy team in damaging ice and deep slowing.",
      "colors": [
        "#e6f8ff",
        "#6078b7"
      ]
    },
    "sunlion": {
      "name": "Sunlion",
      "icon": "🦁",
      "cost": 5,
      "element": "Light",
      "role": "Striker",
      "hp": 980,
      "attack": 128,
      "armor": 31,
      "range": 1,
      "attackSpeed": 0.91,
      "manaMax": 102,
      "ability": "Solar Roar",
      "abilityKey": "solarRoar",
      "abilityText": "Damages every enemy and wraps all allies in radiant shields.",
      "colors": [
        "#ffd86f",
        "#9c573a"
      ]
    },
    "aetherion": {
      "name": "Aetherion",
      "icon": "🌌",
      "cost": 5,
      "element": "Arcane",
      "role": "Striker",
      "hp": 900,
      "attack": 130,
      "armor": 26,
      "range": 4,
      "attackSpeed": 0.92,
      "manaMax": 108,
      "ability": "Aether Beam",
      "abilityKey": "aetherBeam",
      "abilityText": "Fires a devastating beam through the strongest cluster of enemies.",
      "colors": [
        "#a8a0ff",
        "#3c286f"
      ]
    },
    "emberMedic": {
      "name": "Ember Medic",
      "icon": "🦎",
      "cost": 2,
      "element": "Fire",
      "role": "Healer",
      "hp": 560,
      "attack": 48,
      "armor": 14,
      "range": 3,
      "attackSpeed": 0.82,
      "manaMax": 66,
      "ability": "Cauterizing Spark",
      "abilityKey": "supportHeal",
      "abilityText": "Heals the two most injured allies and leaves them with a small protective ember shield.",
      "supportHeal": {
        "targets": 2,
        "flat": 82,
        "pct": 0.032,
        "shieldPct": 0.025
      },
      "colors": [
        "#ff9a67",
        "#7a3136"
      ]
    },
    "warflare": {
      "name": "Warflare",
      "icon": "🚩",
      "cost": 1,
      "element": "Fire",
      "role": "Buffer",
      "hp": 480,
      "attack": 45,
      "armor": 11,
      "range": 3,
      "attackSpeed": 0.87,
      "manaMax": 62,
      "ability": "Kindle Courage",
      "abilityKey": "supportBuff",
      "abilityText": "Raises the attack of two high-damage allies for a short time.",
      "supportBuff": {
        "targets": 2,
        "attackPct": 0.12,
        "duration": 4300
      },
      "colors": [
        "#ff875f",
        "#743040"
      ]
    },
    "tideNurse": {
      "name": "Tide Nurse",
      "icon": "🫧",
      "cost": 1,
      "element": "Water",
      "role": "Healer",
      "hp": 455,
      "attack": 39,
      "armor": 10,
      "range": 4,
      "attackSpeed": 0.8,
      "manaMax": 56,
      "ability": "Restoring Bubble",
      "abilityKey": "supportHeal",
      "abilityText": "Rapidly restores the most injured ally and grants a little mana.",
      "supportHeal": {
        "targets": 1,
        "flat": 118,
        "pct": 0.04,
        "mana": 12
      },
      "colors": [
        "#78ddf0",
        "#2e5985"
      ]
    },
    "currentCaller": {
      "name": "Current Caller",
      "icon": "🐬",
      "cost": 3,
      "element": "Water",
      "role": "Buffer",
      "hp": 650,
      "attack": 62,
      "armor": 18,
      "range": 4,
      "attackSpeed": 0.82,
      "manaMax": 82,
      "ability": "Flow State",
      "abilityKey": "supportBuff",
      "abilityText": "Accelerates three allies and gives them an immediate burst of mana.",
      "supportBuff": {
        "targets": 3,
        "speedPct": 0.18,
        "mana": 12,
        "duration": 5200
      },
      "colors": [
        "#5fcde3",
        "#315687"
      ]
    },
    "bloomDoe": {
      "name": "Bloom Doe",
      "icon": "🦌",
      "cost": 3,
      "element": "Nature",
      "role": "Healer",
      "hp": 660,
      "attack": 55,
      "armor": 18,
      "range": 3,
      "attackSpeed": 0.81,
      "manaMax": 78,
      "ability": "Spring Renewal",
      "abilityKey": "supportHeal",
      "abilityText": "Heals three injured allies and gives them strong temporary regeneration.",
      "supportHeal": {
        "targets": 3,
        "flat": 76,
        "pct": 0.03,
        "regen": 10,
        "regenDuration": 4500
      },
      "colors": [
        "#8bd98a",
        "#3f6d4b"
      ]
    },
    "groveHerald": {
      "name": "Grove Herald",
      "icon": "🪈",
      "cost": 2,
      "element": "Nature",
      "role": "Buffer",
      "hp": 570,
      "attack": 47,
      "armor": 16,
      "range": 3,
      "attackSpeed": 0.85,
      "manaMax": 68,
      "ability": "Old-Growth Hymn",
      "abilityKey": "supportBuff",
      "abilityText": "Strengthens three allies with armour and regeneration.",
      "supportBuff": {
        "targets": 3,
        "armor": 9,
        "regen": 7,
        "duration": 5000
      },
      "colors": [
        "#79cf81",
        "#315e43"
      ]
    },
    "pulseHare": {
      "name": "Pulse Hare",
      "icon": "🐇",
      "cost": 2,
      "element": "Electric",
      "role": "Healer",
      "hp": 515,
      "attack": 49,
      "armor": 12,
      "range": 4,
      "attackSpeed": 0.98,
      "manaMax": 64,
      "ability": "Defibrillating Arc",
      "abilityKey": "supportHeal",
      "abilityText": "Heals two allies and jump-starts their mana.",
      "supportHeal": {
        "targets": 2,
        "flat": 74,
        "pct": 0.026,
        "mana": 18
      },
      "colors": [
        "#ffe36a",
        "#635895"
      ]
    },
    "voltConductor": {
      "name": "Volt Conductor",
      "icon": "🎼",
      "cost": 4,
      "element": "Electric",
      "role": "Buffer",
      "hp": 690,
      "attack": 72,
      "armor": 19,
      "range": 4,
      "attackSpeed": 0.92,
      "manaMax": 92,
      "ability": "Overclock Chorus",
      "abilityKey": "supportBuff",
      "abilityText": "Greatly boosts four allies' attack speed and grants mana.",
      "supportBuff": {
        "targets": 4,
        "speedPct": 0.28,
        "mana": 18,
        "duration": 5600
      },
      "colors": [
        "#ffe466",
        "#4c4a9e"
      ]
    },
    "frostFawn": {
      "name": "Frost Fawn",
      "icon": "🦌",
      "cost": 1,
      "element": "Ice",
      "role": "Healer",
      "hp": 470,
      "attack": 40,
      "armor": 12,
      "range": 3,
      "attackSpeed": 0.78,
      "manaMax": 58,
      "ability": "Cooling Grace",
      "abilityKey": "supportHeal",
      "abilityText": "Heals two allies and coats them in a light ice shield.",
      "supportHeal": {
        "targets": 2,
        "flat": 68,
        "pct": 0.024,
        "shieldPct": 0.04
      },
      "colors": [
        "#d8f6ff",
        "#5c75a5"
      ]
    },
    "rimeBell": {
      "name": "Rime Bell",
      "icon": "🔔",
      "cost": 3,
      "element": "Ice",
      "role": "Buffer",
      "hp": 700,
      "attack": 56,
      "armor": 24,
      "range": 3,
      "attackSpeed": 0.72,
      "manaMax": 84,
      "ability": "Winter Formation",
      "abilityKey": "supportBuff",
      "abilityText": "Grants three allies armour and damage reduction.",
      "supportBuff": {
        "targets": 3,
        "armor": 18,
        "damageReduction": 0.08,
        "duration": 5600
      },
      "colors": [
        "#bcecff",
        "#52699c"
      ]
    },
    "duskLeech": {
      "name": "Dusk Leech",
      "icon": "🦇",
      "cost": 4,
      "element": "Shadow",
      "role": "Healer",
      "hp": 700,
      "attack": 78,
      "armor": 18,
      "range": 4,
      "attackSpeed": 0.86,
      "manaMax": 90,
      "ability": "Siphon Mercy",
      "abilityKey": "supportHeal",
      "abilityText": "Drains the weakest enemy and distributes the stolen life to two allies.",
      "supportHeal": {
        "targets": 2,
        "flat": 105,
        "pct": 0.032,
        "damage": 115
      },
      "colors": [
        "#9b68c8",
        "#2b1d44"
      ]
    },
    "nightDrummer": {
      "name": "Night Drummer",
      "icon": "🥁",
      "cost": 2,
      "element": "Shadow",
      "role": "Buffer",
      "hp": 550,
      "attack": 58,
      "armor": 13,
      "range": 3,
      "attackSpeed": 0.9,
      "manaMax": 70,
      "ability": "Dread Rhythm",
      "abilityKey": "supportBuff",
      "abilityText": "Gives two carries extra attack and critical chance.",
      "supportBuff": {
        "targets": 2,
        "attackPct": 0.1,
        "crit": 0.14,
        "duration": 4800
      },
      "colors": [
        "#8d5abc",
        "#281a3e"
      ]
    },
    "haloDove": {
      "name": "Halo Dove",
      "icon": "🕊️",
      "cost": 5,
      "element": "Light",
      "role": "Healer",
      "hp": 820,
      "attack": 80,
      "armor": 24,
      "range": 5,
      "attackSpeed": 0.83,
      "manaMax": 104,
      "ability": "Sanctuary Dawn",
      "abilityKey": "supportHeal",
      "abilityText": "Powerfully heals and shields the entire allied team.",
      "supportHeal": {
        "targets": 99,
        "flat": 96,
        "pct": 0.04,
        "shieldPct": 0.05
      },
      "colors": [
        "#fff0a3",
        "#9f6d94"
      ]
    },
    "dawnStandard": {
      "name": "Dawn Standard",
      "icon": "🏳️",
      "cost": 4,
      "element": "Light",
      "role": "Buffer",
      "hp": 735,
      "attack": 66,
      "armor": 22,
      "range": 4,
      "attackSpeed": 0.79,
      "manaMax": 94,
      "ability": "Radiant Doctrine",
      "abilityKey": "supportBuff",
      "abilityText": "Boosts four allies' ability power and grants a small shield.",
      "supportBuff": {
        "targets": 4,
        "abilityPct": 0.24,
        "shieldPct": 0.04,
        "duration": 5700
      },
      "colors": [
        "#ffe88b",
        "#8d679f"
      ]
    },
    "runeOracle": {
      "name": "Rune Oracle",
      "icon": "🔮",
      "cost": 4,
      "element": "Arcane",
      "role": "Healer",
      "hp": 680,
      "attack": 68,
      "armor": 18,
      "range": 5,
      "attackSpeed": 0.78,
      "manaMax": 88,
      "ability": "Rewrite Fate",
      "abilityKey": "supportHeal",
      "abilityText": "Heals three allies and floods them with mana.",
      "supportHeal": {
        "targets": 3,
        "flat": 98,
        "pct": 0.03,
        "mana": 25
      },
      "colors": [
        "#aca8ff",
        "#50408d"
      ]
    },
    "aetherMaestro": {
      "name": "Aether Maestro",
      "icon": "🎻",
      "cost": 5,
      "element": "Arcane",
      "role": "Buffer",
      "hp": 850,
      "attack": 86,
      "armor": 24,
      "range": 5,
      "attackSpeed": 0.82,
      "manaMax": 108,
      "ability": "Grand Convergence",
      "abilityKey": "supportBuff",
      "abilityText": "Empowers the whole team with attack, ability power, and starting mana.",
      "supportBuff": {
        "targets": 99,
        "attackPct": 0.22,
        "abilityPct": 0.3,
        "mana": 20,
        "duration": 6500
      },
      "colors": [
        "#a89eff",
        "#44317f"
      ]
    },
    "coalback": {
      "name": "Coalback",
      "icon": "🦔",
      "cost": 3,
      "element": "Fire",
      "role": "Vanguard",
      "hp": 840,
      "attack": 62,
      "armor": 29,
      "range": 1,
      "attackSpeed": 0.74,
      "manaMax": 85,
      "ability": "Furnace Guard",
      "abilityKey": "furnaceGuard",
      "abilityText": "Raises a shield, then scorches enemies within one tile.",
      "colors": [
        "#fb9954",
        "#672739"
      ]
    },
    "mistotter": {
      "name": "Mist Otter",
      "icon": "🦦",
      "cost": 2,
      "element": "Water",
      "role": "Assassin",
      "hp": 550,
      "attack": 73,
      "armor": 13,
      "range": 1,
      "attackSpeed": 1.08,
      "manaMax": 70,
      "ability": "Undertow",
      "abilityKey": "undertow",
      "abilityText": "Dashes to the weakest enemy and steals a little of the damage as health.",
      "colors": [
        "#78e3eb",
        "#284f88"
      ]
    },
    "brambletoad": {
      "name": "Brambletoad",
      "icon": "🐸",
      "cost": 2,
      "element": "Nature",
      "role": "Vanguard",
      "hp": 750,
      "attack": 48,
      "armor": 27,
      "range": 1,
      "attackSpeed": 0.74,
      "manaMax": 72,
      "ability": "Bramble Shelter",
      "abilityKey": "brambleShelter",
      "abilityText": "Shields itself and heals the most injured nearby ally.",
      "colors": [
        "#b5d973",
        "#315448"
      ]
    },
    "teslalynx": {
      "name": "Tesla Lynx",
      "icon": "🐆",
      "cost": 3,
      "element": "Electric",
      "role": "Striker",
      "hp": 720,
      "attack": 91,
      "armor": 18,
      "range": 2,
      "attackSpeed": 0.96,
      "manaMax": 82,
      "ability": "Capacitor Burst",
      "abilityKey": "capacitorBurst",
      "abilityText": "Discharges through the closest three enemies, briefly slowing them.",
      "colors": [
        "#ffe777",
        "#62478e"
      ]
    },
    "icecarapace": {
      "name": "Icecarapace",
      "icon": "🦞",
      "cost": 3,
      "element": "Ice",
      "role": "Striker",
      "hp": 760,
      "attack": 87,
      "armor": 24,
      "range": 1,
      "attackSpeed": 0.86,
      "manaMax": 80,
      "ability": "Cold Snap",
      "abilityKey": "coldSnap",
      "abilityText": "Shatters ice around its target, dealing damage and slowing enemies.",
      "colors": [
        "#a6eeff",
        "#465b94"
      ]
    },
    "veilhound": {
      "name": "Veilhound",
      "icon": "🐺",
      "cost": 2,
      "element": "Shadow",
      "role": "Ranger",
      "hp": 515,
      "attack": 68,
      "armor": 12,
      "range": 4,
      "attackSpeed": 1,
      "manaMax": 74,
      "ability": "Veil Bolt",
      "abilityKey": "veilBolt",
      "abilityText": "Strikes the lowest-health enemy harder when it is already wounded.",
      "colors": [
        "#ba91dc",
        "#412858"
      ]
    },
    "lumenkit": {
      "name": "Lumenkit",
      "icon": "🐱",
      "cost": 1,
      "element": "Light",
      "role": "Striker",
      "hp": 480,
      "attack": 54,
      "armor": 11,
      "range": 1,
      "attackSpeed": 1.04,
      "manaMax": 64,
      "ability": "Dawn Pounce",
      "abilityKey": "dawnPounce",
      "abilityText": "A radiant strike damages its target and gives the caster a small shield.",
      "colors": [
        "#fff3aa",
        "#9b608f"
      ]
    },
    "glyphmantis": {
      "name": "Glyph Mantis",
      "icon": "🦗",
      "cost": 4,
      "element": "Arcane",
      "role": "Assassin",
      "hp": 740,
      "attack": 102,
      "armor": 19,
      "range": 1,
      "attackSpeed": 1.08,
      "manaMax": 86,
      "ability": "Rift Cut",
      "abilityKey": "riftCut",
      "abilityText": "Blinks beside the weakest enemy, cuts with arcane energy and gains mana.",
      "colors": [
        "#b4aeff",
        "#3b4385"
      ]
    }
  },
  "maps": {
    "emberFoundry": {
      "name": "Ember Foundry",
      "icon": "🌋",
      "description": "Lava vents pulse every two seconds. Fire spirits ignore the damage.",
      "feature": "Lava tiles deal 3% maximum health as pure damage."
    },
    "verdantChasm": {
      "name": "Verdant Chasm",
      "icon": "🌿",
      "description": "Thorn pillars create choke points while brush hides agile units.",
      "feature": "Brush: 15% dodge, or 25% for Nature. Thorn pillars reshape the lanes."
    },
    "frozenPass": {
      "name": "Frozen Pass",
      "icon": "❄️",
      "description": "Random ice sheets and pillars reshape the pass for three rounds.",
      "feature": "Non-Ice spirits standing on ice lose 15% attack and movement speed."
    },
    "stormCoast": {
      "name": "Storm Coast",
      "icon": "🌊",
      "description": "Mana currents cut across the board as lightning rolls offshore.",
      "feature": "Units on current tiles gain 4 mana each second."
    },
    "moonlitRuins": {
      "name": "Moonlit Ruins",
      "icon": "🌙",
      "description": "Broken pillars split the arena and deep shadows cover the centre.",
      "feature": "Shadow spirits and Assassins gain extra critical chance here."
    },
    "skyBastion": {
      "name": "Sky Bastion",
      "icon": "☁️",
      "description": "Random missing floor spaces surround powerful mirrored runic nodes.",
      "feature": "Random mirrored nodes grant speed, armour, or starting mana."
    }
  },
  "weather": {
    "clear": {
      "name": "Clear Skies",
      "icon": "☀️",
      "text": "No global modifier."
    },
    "night": {
      "name": "Nightfall",
      "icon": "🌘",
      "text": "Assassins and Shadow spirits gain +12% critical chance."
    },
    "rain": {
      "name": "Heavy Rain",
      "icon": "🌧️",
      "text": "Basic attacks generate +4 mana. Water and Electric deal +10% damage; Fire deals 8% less."
    },
    "solar": {
      "name": "Solar Flare",
      "icon": "🌞",
      "text": "Fire and Light gain +12% ability power."
    },
    "blizzard": {
      "name": "Blizzard",
      "icon": "🌨️",
      "text": "Non-Ice spirits lose 10% speed; Ice spirits gain 12 armour."
    },
    "arcane": {
      "name": "Arcane Storm",
      "icon": "🔮",
      "text": "All spirits start with +15 mana and gain +8% ability power."
    }
  },
  "elements": [
    "Fire",
    "Water",
    "Nature",
    "Electric",
    "Ice",
    "Shadow",
    "Light",
    "Arcane"
  ],
  "weaknesses": [
    [
      "Water",
      "Fire",
      "Water extinguishes fire."
    ],
    [
      "Fire",
      "Nature",
      "Flames burn vegetation."
    ],
    [
      "Fire",
      "Ice",
      "Heat melts ice."
    ],
    [
      "Ice",
      "Nature",
      "Frost damages exposed growth."
    ],
    [
      "Nature",
      "Electric",
      "Roots and wood insulate against electrical attacks."
    ],
    [
      "Electric",
      "Water",
      "Water carries the discharge through aquatic spirits."
    ],
    [
      "Light",
      "Shadow",
      "Light dispels shadows."
    ],
    [
      "Shadow",
      "Arcane",
      "Corruption disrupts carefully formed runes."
    ],
    [
      "Arcane",
      "Light",
      "Runes bend and refract radiance."
    ]
  ],
  "aoe": {
    "meteor": {
      "name": "Meteor Crash",
      "icon": "☄",
      "element": "Fire",
      "radius": 1,
      "base": 125,
      "perRound": 8,
      "hpFraction": 0.08,
      "text": "Tight blast: radius 1, 125 + 8 per round + 8% of target max HP as Fire damage before armour. Strong single-cluster burst."
    },
    "tempest": {
      "name": "Thunder Bloom",
      "icon": "ϟ",
      "element": "Electric",
      "radius": 2,
      "base": 80,
      "perRound": 5,
      "hpFraction": 0.04,
      "text": "Wide blast: radius 2, 80 + 5 per round + 4% of target max HP as Electric damage before armour. Best against spread formations."
    },
    "void": {
      "name": "Void Rupture",
      "icon": "✺",
      "element": "Shadow",
      "radius": 1,
      "base": 90,
      "perRound": 6,
      "hpFraction": 0.06,
      "text": "Shield breaker: radius 1, removes up to 25% max HP of shield first, then 90 + 6 per round + 6% max HP as Shadow damage before armour."
    }
  }
};

  function rngFor(seed) {
    let seedValue = Number(seed) >>> 0;
    return function () {
      let t = seedValue += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(values, rng) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  const mirror = index => (5 - Math.floor(index / 8)) * 8 + index % 8;
  const board = Array.from({length: 48}, (_, i) => i);
  function connected(blocked) {
    const open = board.filter(i => !blocked.has(i));
    if (!open.length) return false;
    const seen = new Set([open[0]]), todo = [open[0]];
    for (let n = 0; n < todo.length; n++) {
      const i = todo[n], x = i % 8, y = Math.floor(i / 8);
      const neighbours = [x > 0 ? i-1 : -1, x < 7 ? i+1 : -1, y > 0 ? i-8 : -1, y < 5 ? i+8 : -1];
      for (const j of neighbours) if (j >= 0 && !blocked.has(j) && !seen.has(j)) { seen.add(j); todo.push(j); }
    }
    return seen.size === open.length;
  }
  const arenaCache = new Map();
  function arenaForRound(round = 1, seed = 1) {
    round = Math.max(1, Math.min(9999, Math.floor(Number(round) || 1)));
    seed = Number(seed) >>> 0;
    const segment = Math.floor((round - 1) / 3), cacheKey = `${seed}:${segment}`;
    let terrain = arenaCache.get(cacheKey);
    if (!terrain) {
      const mapKeys = Object.keys(DATA.maps), orderRng = rngFor(seed ^ 0x91FEC);
      let mapIndex = Math.floor(orderRng() * mapKeys.length);
      for (let i = 0; i < segment; i++) mapIndex = (mapIndex + 1 + Math.floor(orderRng() * (mapKeys.length-1))) % mapKeys.length;
      const mapKey = mapKeys[mapIndex], rng = rngFor((seed + Math.imul(segment+1, 104729)) >>> 0);
      const blocked = new Set();
      const wantPairs = mapKey === 'skyBastion' ? 4 : 2 + Math.floor(rng()*2);
      // Keep the central crossing open and reject any proposal that isolates a cell.
      const candidates = shuffled(board.filter(i => i >= 24 && ![3,4].includes(i % 8)), rng);
      for (const i of candidates) {
        if (blocked.size >= wantPairs*2) break;
        const next = new Set([...blocked, i, mirror(i)]);
        if (connected(next)) { blocked.add(i); blocked.add(mirror(i)); }
      }
      const kinds = ['lava','brush','ice','current'];
      const tileLists = {lava:[],brush:[],ice:[],current:[]};
      const occupied = new Set(blocked);
      const takePairs = (count, callback) => {
        const candidates = shuffled(board.filter(i => i >= 24 && !occupied.has(i) && !occupied.has(mirror(i))), rng);
        for (const i of candidates.slice(0,count)) {
          const j=mirror(i); occupied.add(i); occupied.add(j); callback(i,j);
        }
      };
      const featured = {emberFoundry:'lava',verdantChasm:'brush',frozenPass:'ice',stormCoast:'current',moonlitRuins:'brush',skyBastion:null}[mapKey];
      if (featured) takePairs(3 + Math.floor(rng()*2), (a,b) => tileLists[featured].push(a,b));
      // A secondary patch changes routing without obscuring the main arena identity.
      // Consume the original shuffle so obstacles, nodes and their RNG sequence stay stable.
      const secondaryOrder = shuffled(kinds.filter(k => k !== featured),rng);
      const biomeTerrain = {
        emberFoundry:['lava'], verdantChasm:['brush','current'], frozenPass:['ice'],
        stormCoast:['current','brush'], moonlitRuins:['brush','current'], skyBastion:['current']
      }[mapKey];
      const other = secondaryOrder.find(kind => biomeTerrain.includes(kind)) || featured;
      takePairs(1, (a,b) => tileLists[other].push(a,b));
      const nodes = {}, nodeKinds = shuffled(['speed','ward','mana'],rng);
      takePairs(3, (a,b) => {const k=nodeKinds.shift(); nodes[a]=k; nodes[b]=k;});
      const weatherKeys = {
        emberFoundry:['clear','night','solar','arcane'], verdantChasm:['clear','night','rain','arcane'],
        frozenPass:['clear','night','blizzard'], stormCoast:['clear','night','rain','arcane'],
        moonlitRuins:['night','arcane'], skyBastion:['clear','night','arcane']
      }[mapKey];
      const weatherKey=weatherKeys[Math.floor(rng()*weatherKeys.length)];
      terrain = {segment, segmentKey:cacheKey, startRound:segment*3+1, endRound:segment*3+3, mapKey,weatherKey,
        blocked:[...blocked].sort((a,b)=>a-b),...tileLists,nodes};
      if (arenaCache.size >= 64) arenaCache.delete(arenaCache.keys().next().value);
      arenaCache.set(cacheKey,terrain);
    }
    return {...JSON.parse(JSON.stringify(terrain)), round};
  }
  function randomBans(seed = 1) {
    return shuffled(Object.keys(DATA.units), rngFor((Number(seed) ^ 0xB4A593) >>> 0)).slice(0,2);
  }
  function effectiveness(attackType, defenceType) {
    if (!attackType || !defenceType || attackType === defenceType) return 1;
    if (DATA.weaknesses.some(([a,b]) => a === attackType && b === defenceType)) return 1.25;
    if (DATA.weaknesses.some(([a,b]) => b === attackType && a === defenceType)) return 0.8;
    return 1;
  }
  function normalizeCommander(raw = {}) {
    const count=(v, fallback) => Number.isFinite(Number(v)) && v !== null ? Math.max(0,Math.min(fallback,Math.floor(Number(v)))) : fallback;
    return {aoeChoice: Object.hasOwn(DATA.aoe,raw.aoeChoice) ? raw.aoeChoice : null,
      freezeLeft:count(raw.freezeLeft,5), aoeLeft:count(raw.aoeLeft,3)};
  }
  root.AetherRules = Object.freeze({...DATA,version:9,terrainRounds:3,freezeCharges:5,aoeCharges:3,
    rngFor,shuffled,mirror,connected,arenaForRound,randomBans,effectiveness,normalizeCommander});
})(globalThis);
