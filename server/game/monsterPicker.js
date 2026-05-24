const monsters = [
  {
    name: "O Vigia",
    rarity: 1,
    minPlayers: 4,
    traits: ["escuta passos", "movimentacao rapida"]
  },
  {
    name: "A Marionete",
    rarity: 0.75,
    minPlayers: 4,
    traits: ["teleporte", "apaga luzes"]
  },
  {
    name: "O Sacerdote",
    rarity: 0.55,
    minPlayers: 5,
    traits: ["maldicoes", "ilusoes"]
  },
  {
    name: "A Crianca",
    rarity: 0.45,
    minPlayers: 6,
    traits: ["silencio", "sons falsos"]
  }
];

export function chooseMonster({ playerCount, difficulty }) {
  const difficultyWeight = difficulty === "hard" ? 1.25 : 1;
  const candidates = monsters.filter((monster) => playerCount >= monster.minPlayers);
  const weighted = candidates.flatMap((monster) => {
    const entries = Math.max(1, Math.round(monster.rarity * difficultyWeight * 10));
    return Array.from({ length: entries }, () => monster);
  });

  return weighted[Math.floor(Math.random() * weighted.length)] || monsters[0];
}

export function getMonsters() {
  return monsters.map((monster) => ({ ...monster }));
}
