import type { Request, Response } from "express";

import { UserService } from "../../services/userService.js";
import { handleServerError } from "../../utils/handleServerError/handleServerError.js";
import type { User, UserBody } from "../../types/users.js";

export const getAllUsers = async (_: Request, res: Response) => {
  try {
    const users = await UserService.getAllUsers();

    res.send(users);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const getUserById = async (
  req: Request<{ id: string }>,
  res: Response<User | { message: string }>
) => {
  const id = req.params.id;

  try {
    const user = await UserService.getUserById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const createUser = async (
  req: Request<{}, {}, UserBody>,
  res: Response<User | { message: string }>
) => {
  const { name, email, password } = req.body;

  const userInputValidation = UserService.validateUserInput({
    name,
    email,
    password,
  });

  if (!userInputValidation.isValid) {
    userInputValidation.errors.forEach((err) => {
      console.error(err);

      return res.status(400).json({ message: "User data validation error" });
    });
  }

  try {
    const result = await UserService.createUser({ name, email, password });

    res.status(201).json(result);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const updateUser = async (
  req: Request<{ id: string }, {}, UserBody>,
  res: Response<User | { message: string }>
) => {
  const id = req.params.id;
  const { name, email, password } = req.body;

  const userInputValidation = UserService.validateUserInput(
    {
      name,
      email,
      password,
    },
    true
  );

  if (!userInputValidation.isValid) {
    userInputValidation.errors.forEach((err) => {
      console.error(err);

      return res.status(400).json({ message: "User data validation error" });
    });
  }

  try {
    const result = await UserService.updateUser(id, { name, email, password });

    res.json(result);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const deleteUser = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  const id = req.params.id;

  try {
    await UserService.deleteUser(id);

    res.status(204).send();
  } catch (err) {
    handleServerError(res, err);
  }
};
