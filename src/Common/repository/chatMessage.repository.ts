import { IChatMessage } from "../interface";
import { ChatMessageModel } from "../../DB/model";
import { DataBaseRepository } from "./base.repository";

export class ChatMessageRepository extends DataBaseRepository<IChatMessage> {
  constructor() {
    super(ChatMessageModel);
  }
}
