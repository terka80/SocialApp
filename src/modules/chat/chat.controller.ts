import { IResponse } from './../../Common/interface/response.interface';
import { responseFormatter } from './../../middleware/response.middleware';
import { authentication } from './../../middleware/authentication.middleware';
import { NextFunction, Request, Response, Router } from "express";

const router = Router()


router.get('/',
    authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<string>> => {
            return {}
        }
    )
)







export default router