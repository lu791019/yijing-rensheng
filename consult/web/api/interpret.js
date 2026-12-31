// 由 npm run build 從 lib/handler.js 打包而成
import { interpretFromEnv } from "../.build/server.js";

export default { fetch: interpretFromEnv };
