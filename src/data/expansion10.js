// Batch 10. "pokemon go" is not a synonym for "pokemon": the search asks about
// raid attackers in a phone game, while /tier-list/pokemon answers for the
// mainline RPG. Folding one into the other gave the query a page that never
// mentions raids.
export const EXPANSION10_KEYWORDS = [
  {
    slug: "pokemon-go",
    name: "Pokemon GO",
    term: "pokemon go tier list",
    category: "gaming",
    score: 35,
    about:
      "Pokemon GO is the location-based Pokemon game played on a phone. Its rankings are about raid attackers, gym defence and three PvP leagues, and the right answer moves with the event calendar.",
    angle:
      "The starter board ranks raid attackers by damage and by how expensive they are to build. Great and Ultra League PvP are deliberately out of scope, because a species can top a league there and never appear on this board.",
    aliases: [
      "tier list pokemon go",
      "pokemon go tier list 2026",
      "pokemon go best attackers",
      "pokemon go raid tier list",
    ],
    roster: [
      ["Mega Rayquaza", "S"], ["Primal Groudon", "S"], ["Primal Kyogre", "S"], ["Mewtwo", "S"],
      ["Dusk Mane Necrozma", "A"], ["Mega Gengar", "A"], ["Kartana", "A"], ["Xurkitree", "A"],
      ["Reshiram", "A"], ["Zekrom", "A"], ["Terrakion", "A"], ["Mega Lucario", "A"],
      ["Mega Tyranitar", "A"], ["Rhyperior", "A"], ["Garchomp", "A"],
      ["Dialga (Origin Forme)", "A"], ["Palkia (Origin Forme)", "A"], ["Giratina (Origin Forme)", "A"],
      ["Mega Swampert", "A"], ["Mega Blaziken", "A"], ["Mega Gardevoir", "A"],
      ["Black Kyurem", "B"], ["White Kyurem", "B"], ["Hydreigon", "B"], ["Chandelure", "B"],
      ["Magnezone", "B"], ["Electivire", "B"], ["Machamp", "B"], ["Roserade", "B"],
      ["Weavile", "B"], ["Salamence", "B"], ["Metagross", "B"], ["Heatran", "B"],
      ["Landorus (Therian Forme)", "B"],
    ],
    faqs: [
      [
        "Does this cover raids, PvP or both?",
        "Raids first. The board ranks attackers by damage per raid and by how expensive they are to build, because that is what a raid team decision turns on. Great League, Ultra League and Master League are separate questions: a species with low stat product can top a capped league and still be unusable in a raid.",
      ],
      [
        "Why are Mega and Primal Pokemon on the same board as regular ones?",
        "Because a real raid team uses both. A Mega or Primal leads the party and boosts the damage of everyone behind it, so leaving them out would describe a team nobody actually fields.",
      ],
      [
        "Is a rarer Pokemon always a better pick?",
        "No. Candy availability, stardust cost and the move set matter more than the dex entry. Several B-tier picks are cheap to build and out-damage a legendary that is stuck with a bad fast move.",
      ],
    ],
  },
];
