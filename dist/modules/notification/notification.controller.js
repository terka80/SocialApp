"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const authentication_middleware_1 = require("../../middleware/authentication.middleware");
const response_middleware_1 = require("../../middleware/response.middleware");
const express_1 = require("express");
const notification_service_1 = require("./notification.service");
const router = (0, express_1.Router)({ strict: true, caseSensitive: true });
router.get("/", (0, authentication_middleware_1.authentication)(), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await notification_service_1.notificationCrudService.findMine(req.user);
    return { data };
}));
router.patch("/seen", (0, authentication_middleware_1.authentication)(), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await notification_service_1.notificationCrudService.markAllSeen(req.user);
    return { data };
}));
router.patch("/:notificationId/seen", (0, authentication_middleware_1.authentication)(), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await notification_service_1.notificationCrudService.markSeen(req.params.notificationId, req.user);
    return { data };
}));
router.delete("/:notificationId", (0, authentication_middleware_1.authentication)(), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    await notification_service_1.notificationCrudService.delete(req.params.notificationId, req.user);
    return { data: { deleted: true } };
}));
exports.default = router;
