import express from "express";

import {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
} from "../controllers/itemController.js";

import { validateItem } from "../middlewares/validateItem.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";
import { uploadItemImage } from "../middlewares/uploadItemImage.js";

const router = express.Router();

router.get("/", authenticateToken, getAllItems);
router.get("/:id", authenticateToken, getItemById);
router.post("/", authenticateToken, uploadItemImage, validateItem, createItem);
router.put(
  "/:id",
  authenticateToken,
  uploadItemImage,
  validateItem,
  updateItem,
);
router.delete("/:id", authenticateToken, deleteItem);

export default router;
