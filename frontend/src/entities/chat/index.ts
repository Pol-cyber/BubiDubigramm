import api from "./api";
import * as types from "./types";

const entityName = "chat";

export default {
  entityName,
  types,
  api,
};

export type { Chat, ChatMember, Message } from "./types";
