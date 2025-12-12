import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { readDb, writeDb } from "../../database/database.js";

const JWT_SECRET = "secret";

export default {
  async register({ username, password, profilePicture }) {
    const db = await readDb();

    const existing = db.users.find((u) => u.username === username);
    // TODO: get ahold of the db using readDb();
    // TODO: check if there is an existing user with the same username
    // TODO: if there is, do the following:
    //       - construct a new Error("Username already taken");
    //       - set the statusCode of that error object to 400
    //       - throw the err
    if (existing) {
      const error = new Error("Username already taken");
      error.statusCode = 400;
      throw error;
    }
    // TODO: otherwise, create a user object. A user has:
    //       - id: a random string-based id (crypto.randomUUID())
    //       - username: a username
    //       - password: a password
    const newUser = {
      id: crypto.randomUUID(),
      username,
      password,
    //       - profilePicture: their profile pic string or an empty string if no picture.
      profilePicture: profilePicture || "", 
    };
    // TODO:  push this user object into db.users
    db.users.push(newUser);
    // TODO:  call the writeDb(db) operation to save changes.
    await writeDb(db);
    // TODO:  return the user object but without their password  (only id, username, profilePicture)

    return {
      id: newUser.id,
      username: newUser.username,
      profilePicture: newUser.profilePicture,
    };
  },

  async login({ username, password }) {
    const db = await readDb();
    // TODO: get ahold of the db using readDb();
    // TODO: check the database for a user with a matching username and password
    const foundUser = db.users.find(
      (user) => user.username === username && user.password === password
    );
    if (!foundUser) {
      const error = new Error("Invalid username or password");
      error.statusCode = 401;
      throw error;
    }
    const token = jwt.sign(
      { userId: foundUser.id, username: foundUser.username }, 
      JWT_SECRET, 
      { expiresIn: "1h" }
    );
    // TODO: if there is no user:
    //       - construct a new Error("Invalid username or password");
    //       - set the statusCode of that error object to 401
    //       - throw the err
    // TODO: otherwise, create a login token. I'll help you out with this one:
    // const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: "1h" })
    // TODO:  return an object that contains 2 things:
    //  - token
    //  - user : { id: user.id, username: user.username, profilePicture: user.profilePicture }

    return {
      token,
      user: {
        id: foundUser.id,
        username: foundUser.username,
        profilePicture: foundUser.profilePicture,
      },
    };
  },
};
