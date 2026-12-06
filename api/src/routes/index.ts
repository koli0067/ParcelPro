import { Router } from 'express';
import { BranchRouters } from '../modules/branch/branch.routes';

const router = Router();
const moduleRoutes = [
  {
    path: '/branches',
    route: BranchRouters,
  },
];
moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});
export default router;