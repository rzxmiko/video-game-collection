
import { Router } from 'express';
import { getExternal } from '../controllers/external.controller.js';

const router = Router();

router.get('/', getExternal);

export default router;
