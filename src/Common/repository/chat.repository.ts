import { IChat } from "../interface";
import { ChatModel } from "../../DB/model";
import { DataBaseRepository } from "./base.repository";

export class ChatRepository extends DataBaseRepository<IChat> {
  constructor() {
    super(ChatModel);
  }
}
