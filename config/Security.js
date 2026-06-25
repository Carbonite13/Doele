import dotenv from "dotenv";
import { logger } from "../public/js/logging";

dotenv.config({ path: ".env.local" });

export const CONSTANTS = {
    SALT_ROUNDS: process.env.SALT_ROUNDS || 10, // default to 10
}