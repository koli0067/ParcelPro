import { Router } from 'express';
import { BranchRouters } from '../modules/branch/branch.routes';
import { UserRoutes } from '../modules/user/user.routes';
import { AdminRoutes } from '../modules/admin/admin.routes';
import { ParcelRoutes } from '../modules/parcel/parcel.routes';

const router = Router();
const moduleRoutes = [
  
  {path: '/branches', route: BranchRouters,},
  { path: '/users', route: UserRoutes },
  { path: '/admin', route: AdminRoutes },
  { path: "/parcels", route: ParcelRoutes },

];
moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});
export default router;