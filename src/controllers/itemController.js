import { prisma } from "../utils/prismaClient.js";
import { unlink } from "node:fs/promises";
import path from "node:path";

const uploadDirectory = path.resolve(process.cwd(), "uploads/items");

async function cleanupUploadedFile(file) {
  if (!file?.path) return;

  try {
    await unlink(file.path);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Failed to remove uploaded file:", error);
    }
  }
}

async function deleteStoredImage(imagePath) {
  if (!imagePath) return;

  const filename = path.basename(imagePath);

  if (!filename || filename === "." || filename === "..") {
    return;
  }

  try {
    await unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Failed to delete stored image:", error);
    }
  }
}

export async function getAllItems(req, res, next) {
  try {
    const items = await prisma.item.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        category: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
}

export async function getItemById(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    const item = await prisma.item.findUnique({
      where: {
        id,
      },
      include: {
        category: true,
      },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (item.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this item.",
      });
    }

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
}

export async function createItem(req, res, next) {
  try {
    const { name, quantity, condition, location, categoryId } = req.body;

    const category = await prisma.category.findUnique({
      where: {
        id: categoryId,
      },
    });

    if (!category) {
      await cleanupUploadedFile(req.file);

      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const newItem = await prisma.item.create({
      data: {
        name: name.trim(),
        quantity,
        condition: condition.trim(),
        location: location.trim(),
        categoryId,
        userId: req.user.id,
        imagePath: req.file ? `uploads/items/${req.file.filename}` : null,
      },
      include: {
        category: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Item created successfully",
      data: newItem,
    });
  } catch (error) {
    await cleanupUploadedFile(req.file);
    next(error);
  }
}

export async function updateItem(req, res, next) {
  try {
    const id = Number(req.params.id);

    const { name, quantity, condition, location, categoryId } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      await cleanupUploadedFile(req.file);

      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    const existingItem = await prisma.item.findUnique({
      where: {
        id,
      },
    });

    if (!existingItem) {
      await cleanupUploadedFile(req.file);

      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (existingItem.userId !== req.user.id) {
      await cleanupUploadedFile(req.file);

      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this item.",
      });
    }

    const category = await prisma.category.findUnique({
      where: {
        id: categoryId,
      },
    });

    if (!category) {
      await cleanupUploadedFile(req.file);

      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const updatedItem = await prisma.item.update({
      where: {
        id,
      },
      data: {
        name: name.trim(),
        quantity,
        condition: condition.trim(),
        location: location.trim(),
        categoryId,
        ...(req.file && {
          imagePath: `uploads/items/${req.file.filename}`,
        }),
      },
      include: {
        category: true,
      },
    });

    if (req.file && existingItem.imagePath) {
      await deleteStoredImage(existingItem.imagePath);
    }

    res.status(200).json({
      success: true,
      message: "Item updated successfully",
      data: updatedItem,
    });
  } catch (error) {
    await cleanupUploadedFile(req.file);
    next(error);
  }
}

export async function deleteItem(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    const existingItem = await prisma.item.findUnique({
      where: {
        id,
      },
    });

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (existingItem.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this item.",
      });
    }

    await prisma.item.delete({
      where: {
        id,
      },
    });

    await deleteStoredImage(existingItem.imagePath);

    res.status(200).json({
      success: true,
      message: "Item deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}
