import { Context } from "../deps.ts";

const logger = async (ctx: Context, next: Function) => {
  console.log(`${ctx.request.method} ${ctx.request.url}`);
  await next();
};

export default logger;
