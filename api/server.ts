import { Application, config } from "./deps.ts";
import routes from "./routes/index.ts";
import middlewares from "./middlewares/index.ts";

const port = parseInt(config()["PORT"]);
const hostname = config()["HOSTNAME"];
const app = new Application();

app.use(middlewares.logger);
app.use(routes.followersLikedTweets.allowedMethods());
app.use(routes.followersLikedTweets.routes());

app.addEventListener("listen", () => {
  console.log(`Listening on port ${hostname} ${port}`);
});

await app.listen({ port, hostname });
