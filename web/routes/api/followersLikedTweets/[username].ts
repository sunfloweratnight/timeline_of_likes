import { env } from "env";
import { HandlerContext } from "$fresh/server.ts";
import { getBearerToken } from "../../../helpers/twitterApiWrapper/getBearerToken.ts";
import { getUser } from "../../../helpers/twitterApiWrapper/getUser.ts";

const { access_token } = await getBearerToken(env.apiKey, env.apiSecretKey);

export const handler = async (
  _req: Request,
  _ctx: HandlerContext
): Promise<Response> => {
  const { username } = _ctx.params;
  const currentUser = await getUser(username, access_token);
  const header = new Headers();
  header.set("Content-Type", "application/json");

  return new Response(JSON.stringify(currentUser), { headers: header });
};
