"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestRepository = void 0;
const friendRequest_model_1 = require("./../../DB/model/friendRequest.model");
const base_repository_1 = require("./base.repository");
class FriendRequestRepository extends base_repository_1.DataBaseRepository {
    constructor() {
        super(friendRequest_model_1.FriendRequestModel);
    }
}
exports.FriendRequestRepository = FriendRequestRepository;
