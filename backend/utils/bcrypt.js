const bcrypt = require('bcrypt');

const SALT_ROUND = 10;

const getHash = async (password)=> {
    return await bcrypt.hash(password, SALT_ROUND)
}

const compare = async (password, hash)=> {
    return await bcrypt.compare(password, hash);
}

module.exports = {
    getHash,
    compare
}