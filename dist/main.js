"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const schema_1 = require("./modules/graphql/schema");
const cloud_service_1 = require("./Common/service/cloud.service");
const connection_db_1 = require("./DB/connection.db");
const config_1 = require("./config");
const error_middleware_1 = require("./middleware/error.middleware");
const node_util_1 = require("node:util");
const node_stream_1 = require("node:stream");
const express_1 = __importDefault(require("express"));
const modules_1 = require("./modules");
const cors_1 = __importDefault(require("cors"));
const express_2 = require("graphql-http/lib/use/express");
const authentication_middleware_1 = require("./middleware/authentication.middleware");
const app = (0, express_1.default)();
const s3ResponsePipe = (0, node_util_1.promisify)(node_stream_1.pipeline);
var corsOptions = {
    origin: function (origin, callback) {
        if (!config_1.ORIGINS.includes(origin)) {
            callback(new Error("Unauthorized origin ", { cause: { status: 401 } }), config_1.ORIGINS);
        }
        else {
            callback(null, config_1.ORIGINS);
        }
    },
};
app.use((0, cors_1.default)(), express_1.default.json());
app.use("/assets", express_1.default.static("./assets"));
(0, connection_db_1.bootstrapDB)(app, config_1.PORT);
app.all("/graphql", (0, authentication_middleware_1.authentication)(), (0, express_2.createHandler)({ schema: schema_1.schema, context: (req) => ({ req }) }));
app.get("/uploads/*path", async (req, res, next) => {
    const Key = req.params.path.join("/");
    const { download = "false", filename = req.params.path.pop(), } = req.query;
    const { Body } = await cloud_service_1.cloudService.getAsset({ Key });
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    if (download == "true") {
        res.setHeader("Content-Disposition", `attachment; fileName="${filename}"`);
    }
    return await s3ResponsePipe(Body, res);
});
app.all("/", async (req, res, next) => {
    return res.status(200).json({ message: "done request" });
});
app.use("/auth", modules_1.authenticationController);
app.use("/user", modules_1.userController);
app.use("/post", modules_1.postController);
app.use("/comment", modules_1.commentController);
app.use("/notification", modules_1.notificationController);
app.use(error_middleware_1.globalErrorHandling);
