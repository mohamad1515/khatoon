import * as cookieParserModule from "cookie-parser";
export const cookieParser = ("default" in cookieParserModule ? cookieParserModule.default : cookieParserModule) as typeof import("cookie-parser");
