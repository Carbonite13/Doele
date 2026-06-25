// password hasing and verification functions
// bcrypt based

import bcrypt from "bcrypt";
import CONSTANTS from '../../config/Security';

// async function to hash password
async function hashPassword({ password }) {
    const hash = bcrypt.hashSync(password, CONSTANTS.SALT_ROUNDS);
    return hash;
};

async function compareHash({ data, encrypted }) {
    return bcrypt.compareSync(data, encrypted);
}

// export securit functions
export default {
    hashPassword,
    compareHash
};
