exports.getMyProfile = async (authHeader) => {
  const res = await fetch(`${process.env.USER_SERVICE_URL}/api/users/me`, {
    headers: { Authorization: authHeader },
  });
  if (!res.ok) throw new Error(`user-service responded with ${res.status}`);
  const body = await res.json();
  return body.data;
};