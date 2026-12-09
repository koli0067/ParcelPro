import { IBranch } from "./branch.interface";
import { Branch } from "./branch.model";
import { Types } from "mongoose";
import AppError from "../../utils/AppError";
import { ERROR_CODES } from "../../constants/errorCodes";

const getAllBranches = async() => {
    const branches = await Branch.find();
  return branches;
}

const createBranch = async(payload:IBranch) => {

  const existingBranch = await Branch.findOne({branchCode:payload.branchCode});
  if(existingBranch){
    throw new AppError(
      409,
      `Branch with code ${payload.branchCode} already exists.`,
      ERROR_CODES.DUPLICATE_RESOURCE,
    );
  }

  const branch = await Branch.create(payload);
  return branch;
}


const getBranchById = async (id:string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid branch ID", ERROR_CODES.VALIDATION_ERROR);
  }
  const branch = await Branch.findById(id);

  if(!branch){
    throw new AppError(
      404,
      `Branch with id ${id} not found.`,
      ERROR_CODES.RESOURCE_NOT_FOUND,
    );
  }
  return branch;
}

const updateBranchStatus = async (id: string, status: IBranch["status"]) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid branch ID", ERROR_CODES.VALIDATION_ERROR);
  }
  const branch = await Branch.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true },
  );
  if (!branch) {
    throw new AppError(
      404,
      `Branch with id ${id} not found.`,
      ERROR_CODES.RESOURCE_NOT_FOUND,
    );
  }
  return branch;
};

export const BranchService = {
    getAllBranches,
    createBranch,
    getBranchById,
    updateBranchStatus,
}