import { Router, helpers } from "../deps.ts";
import { getFollowersLikedTweets } from "../services/twitter.api.ts";

const router = new Router();

router.get("/followersLikedTweets/:username", async (ctx) => {
  const { username } = ctx.params;
  const query = helpers.getQuery(ctx, { mergeParams: true });
  const maxFollowing = parseInt(query.maxFollowing ?? query.max ?? "10", 10);
  const maxLikesPerUser = parseInt(query.maxLikesPerUser ?? query.max ?? "5", 10);

  try {
    const result = await getFollowersLikedTweets(
      username,
      maxFollowing,
      maxLikesPerUser,
    );
    ctx.response.body = result;
  } catch (err) {
    ctx.response.status = 400;
    ctx.response.body = {
      error: err instanceof Error ? err.message : "Failed to fetch timeline.",
    };
  }
});

export default router;
