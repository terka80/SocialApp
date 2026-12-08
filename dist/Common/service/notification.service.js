"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const cache_service_1 = require("./cache.service");
const app_1 = require("firebase-admin/app");
const messaging_1 = require("firebase-admin/messaging");
class NotificationService {
    cacheService;
    client;
    constructor() {
        this.cacheService = cache_service_1.cacheService;
        this.client = (0, app_1.initializeApp)({
            credential: (0, app_1.applicationDefault)(),
        });
    }
    key({ userId }) {
        return `user:FCM:${userId.toString()}`;
    }
    async AddFCM({ userId, FCM }) {
        return await this.cacheService.sAdd({
            key: this.key({ userId }),
            value: FCM,
        });
    }
    async removeFCM({ userId, FCM }) {
        return await this.cacheService.sRem({
            key: this.key({ userId }),
            value: FCM,
        });
    }
    async getFCMs({ userId }) {
        return await this.cacheService.sMembers({ key: this.key({ userId }) });
    }
    async hasFCMs({ userId }) {
        return await this.cacheService.sCard({ key: this.key({ userId }) });
    }
    async removeFCMUser({ userId }) {
        return await this.cacheService.del({ key: this.key({ userId }) });
    }
    async sendNotification({ token, notification, }) {
        return await (0, messaging_1.getMessaging)(this.client).send({
            token,
            notification,
        });
    }
    async sendNotifications({ tokens, notification, }) {
        return await Promise.allSettled(tokens.map((token) => this.sendNotification({ token, notification })));
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
