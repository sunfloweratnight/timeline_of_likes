export async function getUserObj(username: string, token: string) {
  const endpointURL = "https://api.twitter.com/2/users/by?";

  const params = new URLSearchParams({
    usernames: username,
  });

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(endpointURL + params, {
    method: "GET",
    headers,
  });

  if (response.ok) {
    const json = await response.json();
    return json;
  } else {
    throw new Error(response.statusText);
  }
}
