import api from "./api";
import * as types from "./types";

const entityName = "sticker";

export default {
  entityName,
  types,
  api,
};

export type { Sticker } from "./types";
export { stickerKeys } from "./query-keys";
export {
  getStickerSrc,
  getStickerMessageSrc,
  isStickerMessage,
} from "./utils";
