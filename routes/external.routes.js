
import { Router } from 'express';
import { getExternal } from '../controllers/external.controller.js';

const router = Router();

router.get('/', getExternal);

router.get('/test', (req, res) => {
    res.json({ message: 'External route works!' });
}); 

export default router;
