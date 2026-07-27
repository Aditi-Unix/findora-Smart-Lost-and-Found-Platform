const calculateMatchScore = (lostItem, foundItem) => {
  let score = 0;

  // Category = 30 points
  if (lostItem.category === foundItem.category) {
    score += 30;
  }

  // Location = 25 points
  if (
    lostItem.location
      .toLowerCase()
      .includes(foundItem.location.toLowerCase()) ||
    foundItem.location
      .toLowerCase()
      .includes(lostItem.location.toLowerCase())
  ) {
    score += 25;
  }

  // Date difference = 20 points
  const lostDate = new Date(lostItem.date);
  const foundDate = new Date(foundItem.date);

  const difference =
    Math.abs(foundDate - lostDate) / (1000 * 60 * 60 * 24);

  if (difference <= 1) {
    score += 20;
  } else if (difference <= 3) {
    score += 10;
  }

  // Title keywords = 25 points
  const lostWords = lostItem.title.toLowerCase().split(" ");
  const foundWords = foundItem.title.toLowerCase().split(" ");

  const commonWords = lostWords.filter((word) =>
    foundWords.includes(word)
  );

  if (commonWords.length > 0) {
    score += Math.min(
      25,
      (commonWords.length / lostWords.length) * 25
    );
  }

  return Math.round(score);
};

module.exports = {
  calculateMatchScore,
};