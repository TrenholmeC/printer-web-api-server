const AUTH_KEYS = require('./keys.json');

function valid(key) {
    return Object.hasOwn(AUTH_KEYS, key)
}

function valid_user(key) {
    return valid(key) && AUTH_KEYS[key].type == "user"
}

function valid_printer(key) {
    return valid(key) && AUTH_KEYS[key].type == "printer"
}

function name(req) {
    return AUTH_KEYS[key].name
}

function get_key(req) {
    const authHeader = req.headers.authorization.slice(7);
}

function control_flow(req, validator, validator_err, res, callback) {

    //check for bearer header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'MAK' });
    }

    const key = get_key(req)

    if(validator(key)) {
        callback();
    } else {
        if(valid(key)) res.status(403).send({error: validator_err})
        else res.status(401).send({error: "IAK"}) // "IAK" => Invalid Auth Key
    }
}

// "NAU" => Not A User
const user_control_flow = (req, res, callback) => control_flow(req, valid_user, "NAU", res, callback);

// "NAP" => Not A Printer
const printer_control_flow = (req, res, callback) => control_flow(req, valid_printer, "NAP", res, callback);

// "IAK" => Invalid Auth Key
const any_control_flow = (req, res, callback) => control_flow(req, valid, "IAK", res, callback);

module.exports = {get_key, valid_user, user_control_flow, valid_printer, printer_control_flow, any_control_flow, name}