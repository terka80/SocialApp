"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationCrudService = exports.NotificationCrudService = void 0;
const exception_1 = require("../../Common/exception");
const repository_1 = require("../../Common/repository");
const mongoose_1 = __importDefault(require("mongoose"));
const toNotificationId = (id) => {
    if (!mongoose_1.default.isObjectIdOrHexString(id)) {
        throw new exception_1.BadRequestException("Invalid notification ID");
    }
    return new mongoose_1.default.Types.ObjectId(id);
};
class NotificationCrudService {
    notificationRepository = new repository_1.NotificationRepository();
    async findMine(user) {
        const filter = { recipient_id: user._id };
        const [notifications, unseenCount] = await Promise.all([
            this.notificationRepository.find({
                filter,
                options: { sort: { created_at: -1 } },
            }),
            this.notificationRepository.countDocuments({
                filter: { ...filter, is_seen: false },
            }),
        ]);
        return { notifications, unseenCount };
    }
    async markSeen(id, user) {
        const notification = await this.notificationRepository.findOneAndUpdate({
            filter: {
                notification_id: toNotificationId(id),
                recipient_id: user._id,
            },
            update: { $set: { is_seen: true } },
        });
        if (!notification)
            throw new exception_1.NotFoundException("Notification not found");
        return notification;
    }
    async markAllSeen(user) {
        const result = await this.notificationRepository.updateMany({
            filter: { recipient_id: user._id, is_seen: false },
            update: { $set: { is_seen: true } },
        });
        return { updated: result.modifiedCount };
    }
    async delete(id, user) {
        const notification = await this.notificationRepository.findOneAndDelete({
            filter: {
                notification_id: toNotificationId(id),
                recipient_id: user._id,
            },
        });
        if (!notification)
            throw new exception_1.NotFoundException("Notification not found");
        return notification;
    }
}
exports.NotificationCrudService = NotificationCrudService;
exports.notificationCrudService = new NotificationCrudService();
