import api from "./api";
import * as types from "./types";

const entityName = "image";

export default {
  entityName,
  types,
  api,
};

export type { Image } from "./types";
export { getImageSrc } from "./utils";
