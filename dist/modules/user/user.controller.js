"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const validation_middleware_1 = require("./../../middleware/validation.middleware");
const local_multer_1 = require("./../../Common/utils/multer/local.multer");
const multer_middleware_1 = require("./../../middleware/multer.middleware");
const issuer_1 = require("./../../Common/utils/issuer");
const user_service_1 = require("./user.service");
const security_enum_1 = require("./../../Common/enum/security.enum");
const response_middleware_1 = require("./../../middleware/response.middleware");
const authentication_middleware_1 = require("./../../middleware/authentication.middleware");
const express_1 = require("express");
const validators = __importStar(require("./user.validation"));
const router = (0, express_1.Router)({ strict: true, caseSensitive: true });
router.get("/", authentication_middleware_1.authentication, (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    return { data: req.user };
}));
router.patch("/profile-image", (0, authentication_middleware_1.authentication)(), (0, multer_middleware_1.uploadMiddleware)({
    multerMiddleware: (0, local_multer_1.localFileUpload)({}).single("attachment"),
    validation: local_multer_1.fileValidation.image,
    customPath: "User",
}), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const key = await user_service_1.userService.profileImage(req.file, req.user);
    return { data: key };
}));
router.patch("/profile-cover-image", (0, authentication_middleware_1.authentication)(), (0, multer_middleware_1.uploadMiddleware)({
    multerMiddleware: (0, local_multer_1.localFileUpload)({}).array("attachments", 3),
    validation: local_multer_1.fileValidation.image,
    customPath: "User",
}), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const key = await user_service_1.userService.profileCoverImages(req.files, req.user);
    return { data: key };
}));
router.post("/rotate-token", (0, authentication_middleware_1.authentication)(security_enum_1.tokenTypeEnum.REFRESH), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_service_1.userService.rotateToken(req.payload, req.user, (0, issuer_1.getIssuer)(req));
    return data;
}));
router.post("/logout", (0, authentication_middleware_1.authentication)(), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const data = await user_service_1.userService.logout(req.payload, req.user, req.body);
    return data;
}));
router.post('/send-friend-request', (0, authentication_middleware_1.authentication)(), (0, validation_middleware_1.validation)(validators.sendFriendRequest), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const request = await user_service_1.userService.sendFriendRequest(req.body, req.user);
    return { data: request };
}));
router.post('/accept-friend-request/:friendRequestId', (0, authentication_middleware_1.authentication)(), (0, validation_middleware_1.validation)(validators.acceptFriendRequest), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const request = await user_service_1.userService.acceptFriendRequest(req.params, req.user);
    return { data: request };
}));
router.post('/cancel-friend-request/:friendRequestId', (0, authentication_middleware_1.authentication)(), (0, validation_middleware_1.validation)(validators.acceptFriendRequest), (0, response_middleware_1.responseFormatter)(async (req, res, next) => {
    const request = await user_service_1.userService.cancelFriendRequest(req.params, req.user);
    return { data: request };
}));
exports.default = router;
