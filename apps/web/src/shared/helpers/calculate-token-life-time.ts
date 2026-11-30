export const calculateTokenLifeTime = (unixSeconds: string) => {
  const numUnixSeconds = Number(unixSeconds);

  if (Number.isNaN(numUnixSeconds)) {
    return 0;
  }

  const now = Date.now();
  const target = numUnixSeconds * 1000;

  const minutesLeft = (target - now) / (1000 * 60);

  return minutesLeft;
};
