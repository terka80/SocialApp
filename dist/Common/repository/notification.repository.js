"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRepository = void 0;
const notification_model_1 = require("../../DB/model/notification.model");
const base_repository_1 = require("./base.repository");
class NotificationRepository extends base_repository_1.DataBaseRepository {
    constructor() {
        super(notification_model_1.NotificationModel);
    }
}
exports.NotificationRepository = NotificationRepository;
