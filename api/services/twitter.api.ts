import { getUserObj } from "./getUserObj.twitter.ts";
import { getFollowings } from "./getFollowers.twitter.ts";
import { getLikedTweets } from "./getLikedTweets.ts";
import { twitter_api_client, TweetObject } from "../deps.ts";
import { config } from "../deps.ts";

const api_key = config()["API_KEY"];
const api_key_secret = config()["API_KEY_SECRET"];
const token = await twitter_api_client.getBearerToken(api_key, api_key_secret);

export async function getFollowersLikedTweets(username: string, max: string) {
  const userObj = await getUserObj(username, token);
  const userId = userObj.data[0].id;

  const followingData = await getFollowings(userId, max, token);
  const followerId: number[] = followingData.data.map(
    (follower: { id: string }) => follower.id
  );

  const likedTweetData: any[] = [];
  for (const id of followerId) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    likedTweetData.push(await getLikedTweets(id, max, token));
  }

  const temp = likedTweetData.map((data: any) => {
    return data.data;
  });

  const followingLikedTweetsUrl: any[] = temp.map((tweets: any) => {
    return tweets.map((tweet: TweetObject) => {
      const tweetUrl = `https://twitter.com/${tweet.author_id}/status/${tweet.id}`;
      return {
        tweetUrl: tweetUrl,
      };
    });
  });

  return followingLikedTweetsUrl;
}
