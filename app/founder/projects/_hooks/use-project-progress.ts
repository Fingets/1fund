/**
 * Hook for calculating project funding progress
 * Encapsulates progress calculation logic
 */

/**
 * Calculates funding progress percentage
 */
export function getProgressPercentage(
  fundsRaised: number,
  fundingGoal: number,
): number {
  if (fundingGoal === 0) return 0;
  return Math.round((fundsRaised / fundingGoal) * 100);
}
