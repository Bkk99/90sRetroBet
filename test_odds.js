const calculateEuroOdds = (malayOdds) => {
    if (malayOdds === 0) return 1;
    return malayOdds > 0 ? 1 + malayOdds : 1 + (1 / Math.abs(malayOdds));
};
console.log("-0.90 -> ", calculateEuroOdds(-0.90));
console.log("0.90 -> ", calculateEuroOdds(0.90));
