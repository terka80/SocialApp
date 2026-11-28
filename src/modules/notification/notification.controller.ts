import { authentication } from "../../middleware/authentication.middleware";
import { responseFormatter } from "../../middleware/response.middleware";
import { NextFunction, Request, Response, Router } from "express";
import { notificationCrudService } from "./notification.service";

const router = Router({ strict: true, caseSensitive: true });

router.get(
  "/",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await notificationCrudService.findMine(req.user);
    return { data };
  }),
);

router.patch(
  "/seen",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await notificationCrudService.markAllSeen(req.user);
    return { data };
  }),
);

router.patch(
  "/:notificationId/seen",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await notificationCrudService.markSeen(
      req.params.notificationId as string,
      req.user,
    );
    return { data };
  }),
);

router.delete(
  "/:notificationId",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    await notificationCrudService.delete(
      req.params.notificationId as string,
      req.user,
    );
    return { data: { deleted: true } };
  }),
);

export default router;
