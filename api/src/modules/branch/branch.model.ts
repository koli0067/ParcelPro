import mongoose, { Schema } from "mongoose";
import { IBranch } from "./branch.interface";
import { BRANCH_STATUSES } from "../../constants/auth";

const branchSchema = new Schema<IBranch>({
    branchCode: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    address: {
        type:String,
        required: true
    },
    district: {
        type: String,
        required: true
    },
    area: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: Object.values(BRANCH_STATUSES),
        default: BRANCH_STATUSES.ACTIVE,
        required: true,
    },
},

    {
        timestamps: true,
    }

);

export const Branch = mongoose.model<IBranch>('Branch', branchSchema);