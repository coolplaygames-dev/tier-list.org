// Three starter boards. They exist so a first-time visitor sees a finished
// chart instead of nine empty boxes. Rows are top-to-bottom, columns are
// left-to-right; the axis labels are part of the chart, not a fixed scale.

export const ALIGNMENT_PRESETS = {
  movies: {
    title: "Movies by quality and rewatch value",
    yAxis: "Quality ↑",
    xAxis: "Rewatch value →",
    cells: [
      ["Schindler's List", "Requiem for a Dream"],
      ["The Godfather", "Parasite"],
      ["Paddington 2", "Spirited Away"],
      ["Blade Runner 2049", "Dune"],
      ["Inception", "The Matrix"],
      ["Back to the Future", "Groundhog Day"],
      ["The Room", "Cats"],
      ["Jurassic World Dominion", "The Emoji Movie"],
      ["Fast & Furious 6", "Pirates of the Caribbean 4"],
    ],
  },
  games: {
    title: "Games by quality and replay value",
    yAxis: "Quality ↑",
    xAxis: "Replay value →",
    cells: [
      ["Disco Elysium", "Outer Wilds"],
      ["Elden Ring", "Baldur's Gate 3"],
      ["Hades", "Slay the Spire"],
      ["Death Stranding", "Alan Wake 2"],
      ["The Witcher 3", "Mass Effect 2"],
      ["Stardew Valley", "Minecraft"],
      ["Big Rigs", "Superman 64"],
      ["Anthem", "Babylon's Fall"],
      ["Fall Guys", "Among Us"],
    ],
  },
  food: {
    title: "Food by quality and craveability",
    yAxis: "Quality ↑",
    xAxis: "Craveability →",
    cells: [
      ["Oysters", "Blue cheese"],
      ["Sushi", "Ramen"],
      ["Pizza", "Tacos"],
      ["Beetroot", "Licorice"],
      ["Pasta", "Curry"],
      ["Burgers", "Fries"],
      ["Casu marzu", "Hakarl"],
      ["Airport sandwich", "Gas station sushi"],
      ["Instant noodles", "Cereal"],
    ],
  },
};

export const ALIGNMENT_PRESET_ORDER = ["movies", "games", "food"];

export function presetByName(name) {
  return ALIGNMENT_PRESETS[name] || ALIGNMENT_PRESETS.movies;
}
