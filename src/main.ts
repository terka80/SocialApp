import { schema } from "./modules/graphql/schema";
import { createGQLContext } from "./Common/utils/gqlAuth";
import { createHandler } from "graphql-http/lib/use/express";
import { cloudService } from "./Common/service/cloud.service";
import { bootstrapDB } from "./DB/connection.db";
import { ORIGINS, PORT } from "./config";
import { globalErrorHandling } from "./middleware/error.middleware";
import { promisify } from "node:util";
import { pipeline } from "node:stream";
import express from "express";
import {
  authenticationController,
  chatController,
  commentController,
  notificationController,
  postController,
  userController,
} from "./modules";
import cors from "cors";



const app: express.Application = express();
const s3ResponsePipe = promisify(pipeline);
var corsOptions = {
  origin: function (origin: string, callback: Function) {
    if (!ORIGINS.includes(origin)) {
      callback(
        new Error("Unauthorized origin ", { cause: { status: 401 } }),
        ORIGINS,
      );
    } else {
      callback(null, ORIGINS);
    }
  },
};

app.use(cors(), express.json());
app.use("/assets", express.static("./assets"));

bootstrapDB(app, PORT);
app.get(
  "/uploads/*path",
  async (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    const Key = (req.params.path as string[]).join("/");
    const {
      download = "false",
      filename = (req.params.path as string[]).pop(),
    } = req.query as { download?: "true" | "false"; filename?: string };
    const { Body } = await cloudService.getAsset({ Key });
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    if (download == "true") {
      res.setHeader(
        "Content-Disposition",
        `attachment; fileName="${filename}"`,
      );
    }
    return await s3ResponsePipe(Body as NodeJS.ReadableStream, res);
  },
);
app.all(
  "/",
  async (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ): Promise<express.Response> => {
    return res.status(200).json({ message: "done request" });
  },
);
app.use("/auth", authenticationController);
app.use("/user", userController);
app.use("/post", postController);
app.use("/comment", commentController);
app.use("/notification", notificationController);
app.use("/chat", chatController);
app.all("/graphql", createHandler({ schema, context: createGQLContext }));

app.use(globalErrorHandling);
