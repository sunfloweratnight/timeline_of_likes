import { Router, helpers } from "../deps.ts";
import { getFollowersLikedTweets } from "../services/twitter.api.ts";

const router = new Router();

router.get("/followersLikedTweets/:username", async (ctx) => {
  const { username, max } = helpers.getQuery(ctx, { mergeParams: true });
  const followersLikedTweets = await getFollowersLikedTweets(username, max);
  ctx.response.body = followersLikedTweets;
});

export default router;
