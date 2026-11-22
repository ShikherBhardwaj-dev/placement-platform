exports.getProfiles = async (userIds) => {
  const unique = [...new Set(userIds.map(String))];
  const entries = await Promise.all(
    unique.map(async (id) => {
      try {
        const res = await fetch(
          `${process.env.USER_SERVICE_URL}/api/users/internal/${encodeURIComponent(id)}`,
          {
            headers: { 'x-internal-key': process.env.INTERNAL_API_KEY },
            signal: AbortSignal.timeout(3000),
          }
        );
        if (!res.ok) return [id, null];
        const body = await res.json();
        return [id, body.data];
      } catch {
        return [id, null]; // user-service slow or down: the list still loads, without details
      }
    })
  );
  return new Map(entries);
};