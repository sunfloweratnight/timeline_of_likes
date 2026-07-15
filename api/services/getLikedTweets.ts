export async function getLikedTweets(id: number, max: string, token: string) {
  const endpoint = `https://api.twitter.com/2/users/${id}/liked_tweets?`;

  const params = new URLSearchParams({
    "tweet.fields": "author_id",
    max_results: max,
  });

  const headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(endpoint + params, {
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
