import * as AuthController from "@/api/auth/auth.controller.js";
import { validateLogin, validateRegister } from "@/middlewares/validation.middleware.js";
import { Router } from "express";

const authRouter = Router();

authRouter.post("/login", validateLogin, AuthController.signIn);
authRouter.post("/register", validateRegister, AuthController.signUp);
authRouter.post("/refresh", AuthController.refreshSign);
authRouter.post("/logout", AuthController.signOut);

export default authRouter;
