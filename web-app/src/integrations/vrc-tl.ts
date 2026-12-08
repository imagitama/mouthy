export const getClubId = (url: string): string | null => {
  const match = url.match(/\/organizer\/detail\/(\d+)/);
  return match ? match[1] : null;
};

export const nsfwHint = ``;
