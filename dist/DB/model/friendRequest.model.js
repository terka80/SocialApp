"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FriendRequestModel = exports.friendRequestSchema = void 0;
const user_enum_1 = require("./../../Common/enum/user.enum");
const mongoose_1 = __importDefault(require("mongoose"));
exports.friendRequestSchema = new mongoose_1.default.Schema({
    note: { type: String, minLength: 5, maxLength: 5000 },
    senderId: { type: mongoose_1.default.Types.ObjectId, ref: 'User', required: true },
    receiverId: { type: mongoose_1.default.Types.ObjectId, ref: 'User', required: true },
    status: { type: Number, default: user_enum_1.FriendRequestEnum.PENDING, enum: user_enum_1.FriendRequestEnum }
}, {
    strict: true,
    strictQuery: true,
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    autoIndex: true,
});
exports.FriendRequestModel = mongoose_1.default.models.FriendRequest ||
    mongoose_1.default.model("friendRequestSchema", exports.friendRequestSchema);
