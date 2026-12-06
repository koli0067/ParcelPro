import express from "express";
import { BranchController } from "./branch.controller";

console.log("branch.routes.ts loaded!");

const router = express.Router();

router.get("/", BranchController.getAllBranches);
router.post('/', BranchController.createBranch);
router.get('/:id', BranchController.getBranchById)

console.log("createBranch:", typeof BranchController.createBranch);

export const BranchRouters = router;