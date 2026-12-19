import jwt from "jsonwebtoken";

export function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Authentication token is required.",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    if (
      scheme?.toLowerCase() !== "bearer" ||
      !token ||
      authHeader.split(" ").length !== 2
    ) {
      return res.status(401).json({
        message: "Invalid authorization format. Use Bearer <token>.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const userId = Number(decoded.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      return res.status(401).json({
        message: "Invalid token payload.",
      });
    }

    req.user = {
      id: userId,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Authentication token has expired.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        message: "Invalid authentication token.",
      });
    }

    next(error);
  }
}
