export const getClubId = (url: string): string | null => {
  try {
    const match = new URL(url).pathname.match(
      /\/clubs\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
    );

    if (!match) return null;

    return match[1];
  } catch (err) {
    return null;
  }
};

export const nsfwHint = "";
