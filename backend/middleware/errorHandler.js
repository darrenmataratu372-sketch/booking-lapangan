// Penanganan error terpusat. Controller cukup melempar HttpError(status, pesan).

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express 4 tidak menangkap error dari fungsi async, jadi dibungkus dulu.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function notFound(req, res) {
  res
    .status(404)
    .json({ message: `Rute ${req.method} ${req.originalUrl} tidak ditemukan` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ message: "Body request bukan JSON yang valid" });
  }
  console.error("[ERROR]", err);
  res.status(500).json({ message: "Terjadi kesalahan pada server" });
}

module.exports = { HttpError, asyncHandler, notFound, errorHandler };
